import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { EndpointsResource } from '../resources/endpoints';

class MockHTTPClient {
  public get: jest.MockedFunction<(path: string, params?: any) => any> = jest.fn();
  public put: jest.MockedFunction<(path: string, data?: any) => any> = jest.fn();
  public delete: jest.MockedFunction<(path: string, data?: any) => any> = jest.fn();
}

describe('EndpointsResource suspension and resources', () => {
  let client: MockHTTPClient;
  let endpoints: EndpointsResource;

  beforeEach(() => {
    client = new MockHTTPClient();
    endpoints = new EndpointsResource(client as any);
  });

  it('suspends an endpoint with its reason', async () => {
    const answer = { id: 'ep-1', object: 'endpoint.suspension', suspended: true, outcome: 'suspended', error: null };
    client.put.mockResolvedValue(answer);
    expect(await endpoints.suspend('ep-1', { reason: 'organization suspended' })).toEqual(answer);
    expect(client.put).toHaveBeenCalledWith('/v1/endpoints/ep-1/suspension', { reason: 'organization suspended' });
  });

  it('lifts a suspension', async () => {
    client.delete.mockResolvedValue({ id: 'ep-1', object: 'endpoint.suspension', suspended: false, outcome: 'lifted', error: null });
    await endpoints.liftSuspension('ep-1');
    expect(client.delete).toHaveBeenCalledWith('/v1/endpoints/ep-1/suspension');
  });

  it('lists the resources an endpoint owns, encoding its id', async () => {
    client.get.mockResolvedValue({ id: 'ep/1', object: 'endpoint.resources', complete: true, data: [] });
    await endpoints.resources('ep/1');
    expect(client.get).toHaveBeenCalledWith('/v1/endpoints/ep%2F1/resources');
  });
});
