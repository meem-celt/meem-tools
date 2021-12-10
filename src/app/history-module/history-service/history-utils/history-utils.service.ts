import { Injectable } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Injectable({
  providedIn: 'root'
})
export class HistoryUtilsService {

  constructor(private api: ApiService,
    private dataShare: DataShareService) { }

  async getCampainsByLead(url, params) {
    let data;
    await this.api.getCampaign(url, params).toPromise().then(async res => {
      if (res && res.results) {
        data = res.results;
        return data;
      }
    });
    return data;
  }

  async getProposalsByLead(url, params) {
    let data;
    await this.api.getProposal(url, params).toPromise().then(async res => {
      if (res && res.results) {
        data = res.results;
        return data;
      }
    });
    return data;
  }

  getTitledataFromStickyHeader() {
    let titleData = {};
    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      if (result && result['data'] && result['data']['name'] && result['data']['id']) {
        titleData = result['data'];
        return titleData;
      }
    });
    return titleData;
  }
}
