import { Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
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
    await lastValueFrom(this.api.getCampaign(url, params)).then(async res => {
      if (res && res.results) {
        data = res.results;
        return data;
      }
    });
    return data;
  }

  async getProposalsByLead(url, params) {
    let data;
    await lastValueFrom(this.api.getProposal(url, params)).then(async res => {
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

  getPushHistoryParams(params, type?) {
    params['campaign_content_type'] = 'campaign';
    params['proposal_content_type'] = 'proposal';
    if (type === 'contextualPushHistory') {
      params['limit'] = 5;
    } else {
      params['limit'] = 15;
    }
    return params;
  }
}
