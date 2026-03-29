const { google } = require('googleapis');

class SheetsService {
    constructor(tokens) {
        this.oauth2Client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET
        );
        this.oauth2Client.setCredentials(tokens);
        this.sheets = google.sheets({ version: 'v4', auth: this.oauth2Client });
        this.drive = google.drive({ version: 'v3', auth: this.oauth2Client });
    }

    async getOrCreateSheet() {
        // Search for existing sheet
        const response = await this.drive.files.list({
            q: "name = 'Propuestas Runamatic' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false",
            fields: 'files(id, name)',
            spaces: 'drive'
        });

        if (response.data.files.length > 0) {
            return response.data.files[0].id;
        }

        // Create new sheet
        const resource = {
            properties: {
                title: 'Propuestas Runamatic'
            }
        };
        const spreadsheet = await this.sheets.spreadsheets.create({
            resource,
            fields: 'spreadsheetId'
        });

        const spreadsheetId = spreadsheet.data.spreadsheetId;

        // Add headers
        await this.sheets.spreadsheets.values.update({
            spreadsheetId,
            range: 'Sheet1!A1:H1',
            valueInputOption: 'RAW',
            resource: {
                values: [['Fecha', 'Cliente', 'Lugar', 'Plan', 'Descripción', 'Valor', 'Asesor', 'URL']]
            }
        });

        return spreadsheetId;
    }

    async appendProposal(data) {
        const spreadsheetId = await this.getOrCreateSheet();
        const values = [
            [
                new Date().toLocaleString(),
                data.clientName,
                data.datePlace,
                data.planType,
                data.mainDesc,
                data.value,
                data.salesRep,
                '' // Reservation for future link
            ]
        ];

        const result = await this.sheets.spreadsheets.values.append({
            spreadsheetId,
            range: 'Sheet1!A:H',
            valueInputOption: 'USER_ENTERED',
            resource: { values }
        });

        return result.data;
    }
}

module.exports = SheetsService;
