import { createClient } from '@base44/sdk';

const appId = import.meta.env.VITE_BASE44_APP_ID;

export const base44 = appId ? createClient({ appId }) : null;
