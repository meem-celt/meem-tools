import { Component, Input } from '@angular/core';
import { FormArray } from '@angular/forms';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FieldControlService } from '../../../shared-module/custom-forms/_service/field-control.service';
import { CreativesService } from 'src/app/_services/creatives.service';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'creatives-modal',
  templateUrl: './creatives-modal.component.html',
  styleUrls: ['./creatives-modal.component.scss']
})
export class CreativesModalComponent {
  @Input() name: string;
  @Input() id: string;
  @Input() isDatatable = false;
  @Input() hideImport = false;
  @Input() creativeType: string;
  urlId: string;
  files = [];
  creativeIds = [];
  activeFileIndex: number = 0;
  hide: boolean = false;
  tabs = ['Upload new'];
  selectedTab: string;
  resetToMainTab: boolean = false;

  /* Form Variables */
  overallForm = new FormArray([]);
  formFields = [];

  reloadSubscription: Subscription;
  creativeFileFormats: any;
  modalLoaded = false;
  tabConfig: any;
  dataLoadedTabs: string[] = [];

  constructor(
    private service: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private route: ActivatedRoute,
    private creativesService: CreativesService
  ) { }

  ngOnInit(): void {
    if (this.isDatatable) {
      this.reloadSubscription = this.dataShare.getToggleReloadDatatable().subscribe(result => {
        if (result) {
          this.dataLoadedTabs = [];
          this.changeTab('Upload new');
        }
      });
    }
    this.route.params.subscribe(params => {
      if ('id' in params) {
        this.urlId = params["id"];
      }
    });
    if (!this.isDatatable && !this.hideImport) {
      this.tabs.unshift('Creatives repository');
      this.changeTab('Creatives repository');
    } else {
      this.changeTab('Upload new');
    }
  }

  getTabConfig(tab: string) {
    this.modalLoaded = false;
    if (!this.isDatatable) {
      this.dataShare.setLoaderState({ loading: true });
    }
    this.service.getTabConfiguration(tab).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.tabConfig = result[0];
        this.creativeFileFormats = {
          image: this.tabConfig['meta']['creativeFileFormats']['image'],
          video: this.tabConfig['meta']['creativeFileFormats']['video']
        };
        if (!this.dataLoadedTabs.includes(this.selectedTab)) {
          if (this.selectedTab == 'Creatives repository') {
            this.service.getBaseURL('core/goal/?depth=2&fields=lineItem__lead&id=' + this.urlId).subscribe(goalResult => {
              this.service.getBaseURL('creatives/creative/?depth=1&advertiser=' + goalResult.results[0]['lineItem']['lead']['advertiser'] + '&brand=' + goalResult.results[0]['lineItem']['lead']['brand']).subscribe(result => {
                this.loadExistingCreatives(result.results);
              });
            });
          } else if (this.isDatatable) {
            this.service.getCreatives(this.urlId).toPromise().then(result => {
              this.loadExistingCreatives(result.results);
            });
          } else if (this.id) {
            this.service.getCreative(this.id).subscribe(result => {
              this.loadExistingCreatives([].push(result));
            });
          }
        }
      }
    });
  }

  handleCreativeAdd(event: any) {
    // this.hide = true;
    // if (this.modalType != 'datatable') {
    //   this.dataShare.setLoaderState({ loading: true });
    // }

    // let obj = {
    //   'type': null,
    //   'file': null,
    //   'isSubmitted': false,
    //   'isSaved': false,
    //   'url': null
    // }

    // obj.type = event;
    // obj.file = null;
    // this.files.push(obj);

    // setTimeout(() => {
    //   let newForm: FormGroup = this.fieldCS.toFormGroup([]);

    //   // Reset form field values
    //   this.formFields.forEach(form => {
    //     form.value = '';
    //   })

    //   newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);

    //   // Set default ad status 
    //   newForm.controls['enabled'].setValue(true);

    //   newForm.controls['name'].setValue(`Creative${this.files.length - 1}`);
    //   switch (event) {
    //     case 'link':
    //       newForm.controls['type'].setValue('Third-Party Ad');
    //       break;
    //     case 'placeholder':
    //       newForm.controls['type'].setValue('Placeholder');
    //       break;
    //     case 'standard':
    //       newForm.controls['type'].setValue('Standard');
    //       break;
    //   }

    //   this.overallForm.push(newForm);
    //   this.activeFileIndex = this.overallForm.length - 1;
    //   this.resetToMainTab = !this.resetToMainTab;
    //   if (this.modalType != 'datatable') {
    //     this.dataShare.setLoaderState({ loading: false });
    //   }
    //   this.hide = false;
    // }, 1000);
  }

  handleFileIndexChanged(event) {
    this.hide = true;
    if (!this.isDatatable) {
      this.dataShare.setLoaderState({ loading: true });
    }
    setTimeout(() => {
      this.activeFileIndex = event;
      this.resetToMainTab = !this.resetToMainTab;
      if (!this.isDatatable) {
        this.dataShare.setLoaderState({ loading: false });
      }
      this.hide = false;
    }, 500);
  }

  closeModal() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard changes?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => {
            this.dataShare.closeDialogBox();
          }
        }, {
          text: "Discard",
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: () => {
            this.ngOnDestroy();
          }
        }
      ]
    });
  }

  handleFormSubmit() {
    let data = this.creativesService.handleSubmissionForCreatives(this.overallForm.controls[this.activeFileIndex].value, this.urlId, this.files[this.activeFileIndex], this.creativeIds[this.activeFileIndex]);
    this.files[this.activeFileIndex]['isSubmitted'] = true;
    if (!data) {
      this.files[this.activeFileIndex]['isSaved'] = false;
    } else {
      this.files[this.activeFileIndex]['isSaved'] = true;
    };
  }

  async loadExistingCreatives(ads: any) {
    this.dataLoadedTabs.push(this.selectedTab);
    for (let [index, ad] of ads.entries()) {
      console.log(ad);
      // let newForm: FormGroup = this.fieldCS.toFormGroup([]);
      // newForm['isEditForm'] = true;
      // newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);

      // let formFields = this.fieldCS.populateValuesToFormFields(this.formFields, ad);
      // formFields = this.fieldCS.toFormFieldObjects(formFields);
      // this.fieldCS.setValueToFormControl(newForm, this.formFields, ad);

      // Get the creative details
      await this.service.getVPCreativesForAd(ad.id).toPromise().then(result => {
        let creative = result.results[0];
        console.log(creative);

        if (creative) {
          // let formFields = this.fieldCS.populateValuesToFormFields(this.formFields, creative);
          // formFields = this.fieldCS.toFormFieldObjects(formFields);
          // this.fieldCS.setValueToFormControl(newForm, this.formFields, creative);

          // Set Creative Type
          switch (creative.type) {
            case 'standard':
              // newForm.controls['type'].setValue('Standard');
              if (creative.asset) {
                this.service.getVPAsset(creative.asset['id']).toPromise().then(result => {
                  ad['creativeFile'] = result['creativeFile'];
                });
              }
              break;
            case 'thirdparty':
              // newForm.controls['type'].setValue('Third-Party Ad');
              break;
            case 'spotPlaceholder':
              // newForm.controls['type'].setValue('Placeholder');
              break;
          }
          this.creativeIds[index] = creative.id;
        } else {
          this.creativeIds[index] = null;
        }

        // Set a value for delete purposes.
        // newForm.controls['adID'].setValue(ad.id);
        // newForm.controls['name'].setValue(ad.name);

        // Get the trackers details
        this.service.getVPTracker(ad.id).toPromise().then(result => {
          let events = result.results;

          let array = new FormArray([]);
          // newForm.addControl('trackers', array);

          for (let event of events) {
            let formFields = this.formFields.filter(field => field.metaData['tab'] === "trackers");
            let form = this.fieldCS.toFormGroup(formFields);

            form.controls['eventId'].setValue(event.event);
            form.controls['url'].setValue(event.url);
            form.controls['id'].setValue(event.id);

            array.push(form);
          }

          this.files.push(ad);
          // this.overallForm.push(newForm);
        })
      })
    }
    this.modalLoaded = true;
    if (!this.isDatatable) {
      this.dataShare.setLoaderState({ loading: false });
    }
  }

  changeTab(tab: string) {
    this.selectedTab = tab;
    this.getTabConfig(this.name + (tab == 'Upload new' ? 'New' : 'Import'));
  }

  ngOnDestroy() {
    this.modalService.hide(12);
    this.dataShare.closeDialogBox();
    if (this.reloadSubscription) {
      this.reloadSubscription.unsubscribe();
    }
  }
}
