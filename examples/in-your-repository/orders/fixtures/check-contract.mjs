import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function readFixture(path) {
  return readFileSync(new URL(path, import.meta.url));
}

function verifyAsset(asset, pinnedIdentity, bytes) {
  assert.deepEqual(asset, pinnedIdentity, 'Incorrect asset identity');
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  assert.equal(sha256, pinnedIdentity.sha256, `Unexpected bytes for ${pinnedIdentity.path}`);
  return JSON.parse(bytes);
}

function verifyRevision(revision, identity, bytes) {
  const spec = verifyAsset(revision.input, identity.input, bytes);
  assert.equal(spec.info.version, identity.infoVersion);
  assert.equal(revision.infoVersion, identity.infoVersion);
  return spec;
}

function verifyChange(before, after, operation, change) {
  const v1 = structuredClone(before);
  const v2 = structuredClone(after);
  const v1Operation = v1.paths[operation.path][operation.method.toLowerCase()];
  const v2Operation = v2.paths[operation.path][operation.method.toLowerCase()];

  assert.equal(v1Operation.operationId, operation.operationId);
  assert.equal(v2Operation.operationId, operation.operationId);
  const added = v2Operation.parameters.filter(parameter =>
    parameter.in === change.addedParameter.in && parameter.name === change.addedParameter.name);
  assert.deepEqual(added, [change.addedParameter], 'Expected one required string region query parameter');
  assert.equal(v1Operation.parameters.some(parameter => parameter.in === 'query'), false,
    'Orders v1 should have no query parameters');

  v2Operation.parameters = v2Operation.parameters.filter(parameter => parameter !== added[0]);
  delete v1.info.version;
  delete v2.info.version;
  assert.deepEqual(v2, v1, 'Unexpected API changes beyond adding region');
}

function verifyWireContract(spec, operation, request, response, fixtureBody) {
  const getOrder = spec.paths[operation.path][operation.method.toLowerCase()];
  const expectedPath = operation.path.replace('{id}', fixtureBody.id);
  const url = new URL(request.path, 'https://example.invalid');
  const query = getOrder.parameters.filter(parameter => parameter.in === 'query');

  assert.equal(request.method, operation.method);
  assert.equal(url.pathname, expectedPath);
  assert.deepEqual([...url.searchParams.keys()], query.map(parameter => parameter.name));
  for (const parameter of query) {
    assert.equal(url.searchParams.get(parameter.name), 'eu');
  }

  const media = getOrder.responses[response.status].content[response.contentType];
  assert.equal(media.schema.$ref, '#/components/schemas/Order');
  const order = spec.components.schemas.Order;
  assert.equal(order.type, 'object');
  assert.deepEqual(order.required, ['id']);
  assert.equal(order.properties.id.type, 'string');
  assert.equal(typeof fixtureBody.id, 'string');
  assert.equal(fixtureBody.id, 'ORD-17');
  assert.deepEqual(response.decoded, fixtureBody);
}

const expectations = JSON.parse(readFixture('expectations.json'));
const { $defs: manifest } = JSON.parse(readFixture('../../contract/manifest.schema.json'));
const revisions = {
  v1: {
    infoVersion: '1.0.0',
    input: { path: 'v1/openapi.json', sha256: manifest.v1Digest.const }
  },
  v2: {
    infoVersion: '2.0.0',
    input: { path: 'v2/openapi.json', sha256: manifest.v2Digest.const }
  }
};
const operation = { method: 'GET', path: '/orders/{id}', operationId: 'getOrder' };
const change = {
  from: 'v1',
  to: 'v2',
  addedParameter: { name: 'region', in: 'query', required: true, schema: { type: 'string' } }
};

test('fixture identity uses the accepted example vocabulary', () => {
  assert.equal(expectations.schema, manifest.schemaId.const);
  assert.equal(expectations.kind, 'fixture');
  assert.equal(expectations.exampleId, 'orders');
  assert.equal(expectations.distribution, 'v1');
  assert.deepEqual([...expectations.targets].sort(), [...manifest.target.enum].sort());
  assert.deepEqual(Object.keys(expectations.revisions).sort(), ['v1', 'v2']);
  assert.deepEqual(expectations.operation, operation);
  assert.deepEqual(expectations.change, change);
});

test('both specs keep their banked bytes, with only region added to the API', () => {
  const v1 = verifyRevision(expectations.revisions.v1, revisions.v1, readFixture(revisions.v1.input.path));
  const v2 = verifyRevision(expectations.revisions.v2, revisions.v2, readFixture(revisions.v2.input.path));
  verifyChange(v1, v2, operation, change);

  const unrelatedChange = structuredClone(v2);
  unrelatedChange.paths[operation.path].get.responses['200'].description = 'A different response';
  assert.throws(() => verifyChange(v1, unrelatedChange, operation, change), /Unexpected API changes/);
});

test('edited bytes, swapped revisions, and a mislabeled version are rejected', () => {
  const v1 = readFixture(revisions.v1.input.path);
  const v2 = readFixture(revisions.v2.input.path);
  const editedV1 = Buffer.concat([v1, Buffer.from('\n')]);

  assert.throws(() => verifyRevision(expectations.revisions.v1, revisions.v1, editedV1), /Unexpected bytes/);
  assert.throws(() => verifyRevision(expectations.revisions.v1, revisions.v1, v2), /Unexpected bytes/);
  assert.throws(() => verifyRevision(expectations.revisions.v2, revisions.v1, v1), /Incorrect asset identity/);
  const mislabeled = { ...expectations.revisions.v1, infoVersion: '2.0.0' };
  assert.throws(() => verifyRevision(mislabeled, revisions.v1, v1), { code: 'ERR_ASSERTION' });
});

test('independent request and decoded response expectations agree with each spec', () => {
  const responseIdentity = { path: 'order-ord-17.json', sha256: manifest.responseDigest.const };
  const fixtureBody = verifyAsset(expectations.responseFixture, responseIdentity, readFixture(responseIdentity.path));
  const requests = {
    v1: { method: 'GET', path: '/orders/ORD-17' },
    v2: { method: 'GET', path: '/orders/ORD-17?region=eu' }
  };
  const response = { status: 200, contentType: 'application/json', decoded: { id: 'ORD-17' } };

  for (const [revision, identity] of Object.entries(revisions)) {
    const expectation = expectations.revisions[revision];
    assert.deepEqual(expectation.request, requests[revision]);
    assert.deepEqual(expectation.response, response);
    const spec = verifyRevision(expectation, identity, readFixture(identity.input.path));
    verifyWireContract(spec, operation, expectation.request, expectation.response, fixtureBody);
  }
});
