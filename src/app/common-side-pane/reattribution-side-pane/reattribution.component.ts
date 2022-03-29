import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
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
  @Input() expandSidePane: boolean;
  @Output() public closePane = new EventEmitter<boolean>();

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
      this.pageName = 'attributions_' + this.router.url.split('/')[2]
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

  onSubmit() {
  }

  getFormattedString(text){
    return text.replaceAll('|',', ');
  }

  setTab(event) {
    this.activeTab = event.name ? event.name : '';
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

  closeNav() {
    this.closePane.emit(false);
  }
}
