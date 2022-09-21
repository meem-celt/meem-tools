import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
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
    await firstValueFrom(this.api.getCampaign(url, params)).then(async res => {
      if (res && res.results) {
        data = res.results;
        return data;
      }
    });
    return data;
  }

  async getProposalsByLead(url, params) {
    let data;
    await firstValueFrom(this.api.getProposal(url, params)).then(async res => {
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

  getPushHistoryParams(result, params, type?) {
    const campaign_content_type = result.findIndex(el => el.name.includes("campaign_content_type"));
    const proposal_content_type = result.findIndex(el => el.name.includes("proposal_content_type"));
    const globalPushHistoryScrollLimit = result.findIndex(el => el.name.includes("globalPushHistoryScrollLimit"));
    const contextualPushHistoryScrollLimit = result.findIndex(el => el.name.includes("contextualPushHistoryScrollLimit"));
    params['campaign_content_type'] = campaign_content_type > -1 ? ((result[campaign_content_type].name.split('=')[1])) : 'campaign';
    params['proposal_content_type'] = proposal_content_type > -1 ? ((result[proposal_content_type].name.split('=')[1])) : 'proposal';
    if (type === 'contextualPushHistory') {
      params['limit'] = contextualPushHistoryScrollLimit > -1 ? Number((result[contextualPushHistoryScrollLimit].name.split('=')[1])) : 5;
    } else {
      params['limit'] = globalPushHistoryScrollLimit > -1 ? Number((result[globalPushHistoryScrollLimit].name.split('=')[1])) : 15;
    }
    
    return params;
  }

}
