import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-reattribution',
  templateUrl: './reattribution.component.html'
})
export class ReattributionComponent {
  @Input() data: any;
  @Input() expandSidePane: boolean;
  @Output() public closePane = new EventEmitter<boolean>();
  pageDetails: any;
  pageName: string;
  fields: any[] = [];
  form: FormGroup;
  loaded: boolean = false;
  isSave: boolean = true;
  orgOption = "default";
  formName: string;
  activeTab: string;
  accordianLoaded = {};
  isAccordianStateOpen = {};
  lineItemAttribution = []
  submit = 0;
  urlParams: any;
  constructor(public utilService: UtilsService,
    private fieldCS: FieldControlService,
    private api: ApiService,
    public dataShare: DataShareService,
    private router: Router) { 
      this.form = this.fieldCS.toFormGroup([]);
    }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.hasOwnProperty('data') && changes.data.currentValue) {
      this.dataShare.setLoaderState({ loading: true, loaderPosition: this.expandSidePane ? 80 : 85 });
      this.formName = changes.data.currentValue.formName;
      this.pageDetails = changes.data.currentValue;
      this.pageName = 'attributions_' + this.router.url.split('/')[2];
      this.setRouterConfig(changes.data.currentValue.page);
      this.getFormConfigurations(this.formName);
    }
  }

  getFormConfigurations(formName): void {
    this.api.getFormGroupConfiguration(formName).subscribe(result => {
      this.loadForm(result.results);
    }, (error) => {
      this.utilService.setErrors(error);
    });
  }

  getLineItemAttributions(id) {
    this.api.getLineItemAttributions(id).subscribe(attributes => {
      this.lineItemAttribution = attributes;
      this.dataShare.setLoaderState({ loading: false });
      this.loaded = true;
    })
  }

  onSubmit(form) {
    console.log(form)
    if (form.structure.includes('Default')) {
      delete form['structure'];
      delete form['customOrg'];
      let data = { ...form, ...this.urlParams }
      this.api.setDefaultOrg(data).subscribe(result => {
        this.utilService.setToast(result.message, 'success');
      }, error => {
        this.utilService.setToast(error.message, 'error');
      })
    } else if (form.structure.includes('Custom')) {
      let processedData = {};
      let data = this.formatStructure(form.customOrg);
      delete form['structure'];
      delete form['customOrg'];
      processedData = { data: data, ...form, ...this.urlParams };
      this.api.setCustomOrg(processedData).subscribe(result => {
        this.utilService.setToast(result.message, 'success');
      }, error => {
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
      let newEle = { designation: ele.id ? ele.designation.designation : ele.designation, users: ele.users.map(x => x.id).join(',').split(',') };
      structure.push(newEle);
    })
    return structure;
  }

  setTab(event) {
    this.activeTab = event.name ? event.name : '';
    if (this.activeTab == 'lineItemAttribution') {
      this.dataShare.setLoaderState({ loading: true, loaderPosition: this.expandSidePane ? 80 : 85 });
      this.loaded = false;
      this.getLineItemAttributions(this.pageDetails.id);
    }
  }

  loadForm(formData) {
    formData.forEach(fields => {
      this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, fields['fields']);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
      this.loaded = true;
      this.dataShare.setLoaderState({ loading: false });
    });
  }

  toggleChevron(isOpen: boolean, i: number) {
    this.isAccordianStateOpen[i] = isOpen;
    if (isOpen) {
      this.accordianLoaded[i] = true;
      setTimeout(() => {
        this.accordianLoaded[i] = false;
      }, 500);
    } else {
      // this.filterSearchTextData('', i);
    }
  }

  reset() {
    this.form = this.fieldCS.toFormGroup([]);
    this.fields = [];
    this.orgOption = "default";
    this.dataShare.setLoaderState({ loading: true, loaderPosition: this.expandSidePane ? 80 : 85 });
    this.loaded = false;
    this.getFormConfigurations(this.formName);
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
