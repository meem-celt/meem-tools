import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-reattribution-pane',
  templateUrl: './reattribution-pane.component.html',
  styleUrls: ['./reattribution-pane.component.scss']
})
export class ReattributionPaneComponent {
  @Input() data: any;
  @Input() expandSidePane: boolean = false;
  @Output() public closePane = new EventEmitter<boolean>();
  pageDetails: any;
  pageName: string;
  loaded: boolean = false;
  pageLoaded: boolean = false;
  orgOption = "default";
  formName: string = 'reattributeOrgStructure';
  activeTab: string;
  accordianLoaded = {};
  isAccordianStateOpen = {};
  lineItemAttribution = []
  submit = 0;
  resetVal = 0;
  urlParams: any;
  lookUpUrl: any;
  externalData: any = {};
  currentUrl: string;
  initialChange: boolean = true;
  prevChange: any = {};
  readOnly: boolean = true;
  permission: string;
  dialogueValue: string;

  constructor(public utilService: UtilsService,
    private api: ApiService,
    public dataShare: DataShareService,
    private fieldCS: FieldControlService) { }
  
  ngOnInit() {
    if (this.data) {
      this.pageDetails = this.data;
      if(this.data?.data){
        this.data['name'] = this.data.data?.name;
        this.data['id'] = this.data.data?.id;
        this.data['type'] = this.data.data?.content_type_name;
        (this.data?.permission) ? this.permission = this.data.permission : '';
      }
      if(this.data.hasOwnProperty('fromCore')){
        this.pageName = this.data.type==="Lead"? 'attributions_leadDetail' : this.data.type==="Line item" ? 'attributions_lineItemDetail' : '';
      }else{
        this.pageName = this.utilService.appendURLEntity('attributions_');
      }
      this.setRouterConfig(this.data.type);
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

  formConfig(event) {
    this.lookUpUrl = event?.meta?.lookupUrls;
    let index = this.lookUpUrl ? this.lookUpUrl.findIndex(url => this.data.page.includes(url.path)) : -1;
    if (index > -1) {
      this.currentUrl = this.lookUpUrl[index].url.replace('$lookUpId', this.data.id);
      this.dataShare.setReadOnlyMultiInput({ url: this.currentUrl, readOnly: true });
    }
  }

  formLoaded(event) {
    setTimeout(() => {
      this.pageLoaded = event;
    }, 500)
  }

  onChange(data) {
    if (data) {
      this.readOnly = data?.structure.includes('Default') ? true : false;
      this.urlParams['sales_person'] = data['sales_person'];
      if (this.initialChange) {
        delete data['structure'];
        if (JSON.stringify(this.prevChange) !== JSON.stringify(data)) {
          Object.keys(this.prevChange).length > 0 ? this.initialChange = false : '';
          this.prevChange = Object.assign({}, data);
        }
      }
      if (!this.initialChange) {
        let index = this.lookUpUrl ? this.lookUpUrl.findIndex(url => this.data.page.includes(url.path)) : -1;
        if (index > -1) {
          this.currentUrl = this.lookUpUrl[index].lookupUrl.replace('$lookUpId', data['sales_person']);
        }
      }
      this.dataShare.setReadOnlyMultiInput({ url: this.currentUrl, readOnly: this.readOnly });
    }
  }

  currentFormValues(event){
    this.dialogueValue = event?.sales_person?.name;
  }

  confirmPopup(form){
    let updateText = !this.readOnly ? 'update and' :'';
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Reattribute",
      message: `Are you sure you want to ${updateText} reattribute this ${(this.data.type).toLowerCase()} to ${this.dialogueValue} ?`,
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => { }
        }, {
          text: "Reattribute",
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: () => {
            this.onSubmit(form);
          }
        }
      ]
    });
  }

  onSubmit(form) {
    let values = {}, customOrg;
    customOrg = form['customOrg'];
    values = { ...this.urlParams };
    let patchData = this.fieldCS.toFormDataFromJSON(values);
    if (this.readOnly) {
      this.api.setDefaultOrg(patchData).subscribe(result => {
        this.utilService.setToast(result.message, 'success');
      }, (error) => {
        this.utilService.setToast(error.message, 'error');
      })
    } else {
      patchData.append('data', JSON.stringify(this.formatStructure(customOrg)));
      this.api.setCustomOrg(patchData).subscribe(result => {
        this.utilService.setToast(result.message, 'success');
      }, (error) => {
        this.utilService.setToast(error.message, 'error');
      })
    }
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
      this.pageLoaded = false;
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
    this.initialChange = true;
    this.pageLoaded = false;
    this.prevChange = {};
  } 

  setRouterConfig(url) {
    switch(url){
      case 'Lead': this.urlParams = { lead: parseInt(this.data.id) };break;
      case 'Line item': this.urlParams = { line_item: this.data.id };break;
    }
  }

  closeNav() {
    this.closePane.emit(false);
  }
}
