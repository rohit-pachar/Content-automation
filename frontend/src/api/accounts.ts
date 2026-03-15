import client from './client';
import type { Account } from '../types';

export async function getAccounts(): Promise<Account[]> {
  const response = await client.get<Account[]>('/accounts');
  return response.data;
}

export async function deleteAccount(id: string): Promise<void> {
  await client.delete(`/accounts/${id}`);
}

export async function getConnectUrl(): Promise<string> {
  const response = await client.get<{ auth_url: string }>('/auth/connect');
  return response.data.auth_url;
}
