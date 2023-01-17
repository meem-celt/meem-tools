class SupplyDemandManagementStoreService {

}

interface Property {
    name: string;
    business_unit: string | number;
    start_date: string;
    end_date: string;
}

interface SDMS {
    name: string;
    properties: Property[];
}