export class BulkWizardUtility {
   static getExtraFields(value, tabConfig, currentServer) {
        let overAllExtraFieldsValues = {};
        const overAllExtraFieldsMeta = tabConfig?.['meta']?.['overAllExtraFields'] ? tabConfig['meta']['overAllExtraFields'] : {};
        const overAllExtraFields = (overAllExtraFieldsMeta.hasOwnProperty(currentServer)) ? overAllExtraFieldsMeta[currentServer] : Array.isArray(overAllExtraFieldsMeta) ? overAllExtraFieldsMeta : [];
        overAllExtraFields.forEach(key => {
            if (value && value.hasOwnProperty(key) && value[key]) {
                overAllExtraFieldsValues[key] = value[key];
            }
        });
        return overAllExtraFieldsValues;
    }
}
