import { ChainConfig, RouteConfig } from "../shared/config-types.js";
export declare function loadChainsFromSheet(sheetId: any, serviceAccount: any): Promise<ChainConfig[]>;
export declare function loadRoutesFromSheet(sheetId: any, serviceAccount: any): Promise<RouteConfig[]>;
