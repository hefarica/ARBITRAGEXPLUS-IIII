import { Route, ExecutionResult, ExecutionError } from './types';
import { getSheetsClient } from '../../shared/sheets-client';

export class SheetsLogger {
  private spreadsheetId: string;
  private apiKey: string;
  private backendUrl: string;

  constructor(spreadsheetId: string, backendUrl: string, apiKey: string) {
    this.spreadsheetId = spreadsheetId;
    this.backendUrl = backendUrl;
    this.apiKey = apiKey;
  }

  public async logExecution(route: Route, result: ExecutionResult): Promise<void> {
    try {
      const sheets = getSheetsClient(this.backendUrl, this.apiKey);
      const row = [
        new Date().toISOString(),
        route.id,
        route.chain,
        result.transactionHash || 'N/A',
        result.profit.toString(),
        result.gasUsed.toString(),
        JSON.stringify(route.steps),
        JSON.stringify(result.details),
      ];

      // Asumimos que el sheets-client tiene un método para appendear filas a una hoja específica
      await sheets.appendRow(this.spreadsheetId, '50_EXEC_LOG', row);
      console.log(`Logged execution for route ${route.id} to 50_EXEC_LOG.`);
    } catch (error) {
      console.error(`Error logging execution for route ${route.id}:`, error);
    }
  }

  public async logError(route: Route, error: ExecutionError): Promise<void> {
    try {
      const sheets = getSheetsClient(this.backendUrl, this.apiKey);
      const row = [
        new Date().toISOString(),
        route.id,
        route.chain,
        error.type,
        error.message,
        error.details ? JSON.stringify(error.details) : 'N/A',
      ];

      // Asumimos que el sheets-client tiene un método para appendear filas a una hoja específica
      await sheets.appendRow(this.spreadsheetId, '51_ERRORS_LOG', row);
      console.log(`Logged error for route ${route.id} to 51_ERRORS_LOG.`);
    } catch (logError) {
      console.error(`Error logging error for route ${route.id}:`, logError);
    }
  }
}

