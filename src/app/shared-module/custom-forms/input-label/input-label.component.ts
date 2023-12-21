import { AfterViewInit, Component, Input, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { Utility } from 'src/app/_helper/utils';
import { UtilsService } from 'src/app/_services/utils.service';
import { Subscription, lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-input-label',
  templateUrl: './input-label.component.html',
  styleUrls: ['./input-label.component.scss']
})
export class InputLabelComponent implements AfterViewInit, OnDestroy {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() horizontalOrientation: boolean;
  @Input() darkTheme: boolean;
  data = {};
  tooltipText: string;
  subscription_1: Subscription;


  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef,
    private utilsService : UtilsService) { }

  ngAfterViewInit(): void {
    this.setLabel();
    this.cdr.detectChanges();
  }

  setFieldLabelData(fieldValue) {
    this.appendText();
    this.changeLabelBasedOnLeadCurrency();
    this.tooltipText = !this.fields.metaData?.isLabelTooltipHidden ? this.utilsService.getTooltipText(this.fields, fieldValue, this.data) : '';
  }

  setLabel() {
    if (this.fields.label) {
      const fieldValue = this.form.controls[this.fields.key].value ?? '';
      this.setFieldLabelData(fieldValue);
      this.subscription_1 = this.form.get(this.fields.key).valueChanges.subscribe(result => {
        this.setFieldLabelData(result);
      });
    }
  }

  appendText() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty('appendText')) {
      let value: any;
      switch (this.fields.metaData['appendText']['type']) {
        case "localStorage":
          value = JSON.parse(localStorage.getItem(this.fields.metaData['appendText']['storageKey']));
          break;
        case "sessionStorage":
          value = JSON.parse(sessionStorage.getItem(this.fields.metaData['appendText']['storageKey']));
          break;
        case "form":
          value = this.form.controls[this.fields.metaData['appendText']['key']].value;
          break;
      }
      
      if (!value) {
        return;
      }

      if (this.fields.metaData['appendText'].hasOwnProperty('key') && this.fields.metaData['appendText']['key']) {
        value = value[this.fields.metaData['appendText']['key']];
      }
      if (value.hasOwnProperty("id")) {
        value = value['id'];
      }
      switch (this.fields.metaData['appendText']['appendType']) {
        case "baseURL":
          const url = eval(this.fields.metaData['appendText']['url']);
          const hasKeys = this.fields.metaData['appendText']['responseKeyCheck'];
          lastValueFrom(this.service.getBaseURL(url)).then(result => {
            if (result && Object.keys(result).every(el => hasKeys.includes(el))) {
              this.data = result;
            }
          });
          break;
      }
    }
  }

  changeLabelBasedOnLeadCurrency() {
    const lead = Utility.getLeadFromMetaFieldForCurrencyExchange(this.fields, this.form);
    if (lead) {
      this.service.getLead(lead.toString(), { 'fields': 'display_currency_exchange' }).subscribe(result => {
        if (result && result.hasOwnProperty('display_currency_exchange') && result['display_currency_exchange']) {
          this.fields.label += " (".concat(result['display_currency_exchange']['shortForm'].toString(), ")");
        }
      });
    }
  }

  ngOnDestroy(): void {
    if (this.subscription_1) {
      this.subscription_1.unsubscribe();
    }
  }

}
