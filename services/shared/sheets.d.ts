export declare function mkSheetsClient(base64Json: string): any;
export declare function writeRows(sheetId: string, range: string, rows: (string | number | boolean)[][]): Promise<void>;
export declare function batchUpdate(sheetId: string, requests: any[]): Promise<void>;
