import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-reattribution',
  templateUrl: './reattribution.component.html',
  styleUrls: ['./reattribution.component.scss']
})
export class ReattributionComponent {
  @Input() data: any;
  @Input() expandSidePane: boolean = false;
  @Output() public closePane = new EventEmitter<boolean>();
  pageDetails: any;
  pageName: string;
  loaded: boolean = false;
  isSave: boolean = true;
  orgOption = "default";
  formName: string;
  activeTab: string;
  accordianLoaded = {};
  isAccordianStateOpen = {};
  lineItemAttribution = []
  submit = 0;
  resetVal = 0;
  urlParams: any;
  constructor(public utilService: UtilsService,
    private fieldCS: FieldControlService,
    private api: ApiService,
    public dataShare: DataShareService,
    private router: Router) { }
  
  ngOnInit() {
    if (this.data) {
      this.formName = this.data.formName;
      this.pageDetails = this.data;
      this.pageName = this.utilService.appendURLEntity('attributions_');
      this.setRouterConfig(this.data.page);
      this.loaded = true;
    }
  }

  getLineItemAttributions() {
    let data = {};
    this.urlParams.hasOwnProperty('lead') ? data['lead_id'] = this.urlParams.lead : (this.urlParams.hasOwnProperty('lineItem') ? data['lineitem_id'] = this.urlParams.lineItem : '');
    this.api.getLineItemAttributions(this.api.toQueryParams(data)).subscribe(attributes => {
      this.lineItemAttribution = attributes;
      this.dataShare.setLoaderState({ loading: false });
      this.loaded = true;
    },(error)=>{
      this.utilService.setToast(error.statusText,'error')
      this.dataShare.setLoaderState({ loading: false });
    })
  }

  onSubmit(form) {
    let values = {}, structure, customOrg;
    structure =  form['structure'];
    customOrg = form['customOrg'];
    delete form['customOrg'];
    delete form['structure'];
    values = { ...this.urlParams, ...form };
    let patchData = this.fieldCS.toFormDataFromJSON(values);
    if (structure.includes('Default')) {
      this.api.setDefaultOrg(patchData).subscribe(result => {
        this.utilService.setToast(result.message, 'success');
      }, (error) => {
        this.utilService.setToast(error.message, 'error');
      })
    } else if (structure.includes('Custom')) {
      patchData.append('data', JSON.stringify(this.formatStructure(customOrg)));
      this.api.setCustomOrg(patchData).subscribe(result => {
        this.utilService.setToast(result.message, 'success');
      }, (error) => {
        this.utilService.setToast(error.message, 'error');
      })
    }
  }

  getFormattedString(text){
    return text.replaceAll('|',', ');
  }

  formatStructure(data: any) {
    let structure = [];
    data.map(ele => {
      let newEle = { designation: ele.designation.id ? ele.designation.designation : ele.designation, user: ele.users.map(user => parseInt(user.id)).join(',').split(',').map(Number) };
      structure.push(newEle);
    })
    return structure;
  }

  setTab(event) {
    this.activeTab = event.name ? event.name : '';
    if (this.activeTab == 'lineItemAttribution') {
      this.dataShare.setLoaderState({ loading: true, loaderPosition: this.expandSidePane ? 80 : 85 });
      this.loaded = false;
      this.getLineItemAttributions();
    } else {
      this.loaded = true;
    }
  }

  toggleChevron(isOpen: boolean, i: number) {
    this.isAccordianStateOpen[i] = isOpen;
    if (isOpen) {
      this.accordianLoaded[i] = true;
      setTimeout(() => {
        this.accordianLoaded[i] = false;
      }, 500);
    }
  }

  reset() {
    this.orgOption = "default";
    this.resetVal +=1;
  } 

  setRouterConfig(url) {
    switch(url){
      case 'leadDetail': this.urlParams = { lead: parseInt(this.data.id) };break;
      case 'lineItemDetail': this.urlParams = { lineItem: this.data.id };break;
    }
  }

  closeNav() {
    this.closePane.emit(false);
  }
}
