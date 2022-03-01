import { Component, ViewChild, Input } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FieldControlService } from '../../../shared-module/custom-forms/_service/field-control.service';
import { CreativesService } from 'src/app/_services/creatives.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Utility } from 'src/app/_helper/utils';
import { Subscription } from 'rxjs';
@Component({
  selector: 'creatives-modal',
  templateUrl: './creatives-modal.component.html',
  styleUrls: ['./creatives-modal.component.scss']
})
export class CreativesModalComponent {

  @Input() showHeader: boolean = false;
  @Input() urlId: string = '';

  modalRef: BsModalRef;

  /* Creatives Modal Variables */
  dataTableHeight: string;
  files = [];
  creativeIds = [];
  activeFileIndex: number = 0;
  hide: boolean = false;
  tabs = [];
  resetToMainTab: boolean = false;

  /* Form Variables */
  overallForm = new FormArray([]);
  formFields = [];
  formGroupName = "createAd";

  /* Subscription */
  pageReloadSubscribe: Subscription;
  initialLoad: boolean = true;


  @ViewChild('creativesModal', { static: true }) creativesModal;

  constructor(
    private service: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private route: ActivatedRoute,
    private router: Router, 
    private creativesService: CreativesService
  ) {
    this.pageReloadSubscribe = this.dataShare.getPageReload().subscribe(result => {
      if (result && !this.initialLoad) {
        this.loadForm(this.formGroupName);
      }
    });
  }

  ngOnInit(): void {
    this.dataTableHeight = document.documentElement.style.getPropertyValue('--height');
    this.route.params.subscribe(params => {
      if ('id' in params) {
        this.urlId = params["id"];
      }
    });

    this.loadForm(this.formGroupName);
    this.initialLoad = false;
  }

  resetVariables() {
    this.files = [];
    this.creativeIds = [];
    this.activeFileIndex = 0;
    this.tabs = [];
    this.overallForm = new FormArray([]);
    this.formFields = [];
  }

  loadForm(formGroupName) {
    this.resetVariables();
    this.dataShare.setLoaderState({ loading: true });
    this.service.getFormGroupConfiguration(formGroupName).toPromise().then(result => {
      if (Array.isArray(result['results'])) {
        // Set the tabs needed
        this.tabs = result.results[0]['meta']['tabs'];

        // Filter out form fields
        if (this.formFields.length == 0) {
          this.formFields = this.fieldCS.toExistingFormFieldObjects(this.formFields, result.results[0]['fields']);
        }
        this.urlId = Utility.getIdAndUrl(this.router.url.split("?")[0])[1];
        this.service.getCreatives(this.urlId).toPromise().then(result => {
          this.loadExistingCreatives(result.results);
        })
      }
    });
  }

  handleCreativeAdd(event) {
    this.hide = true;
    this.dataShare.setLoaderState({ loading: true });

    let obj = {
      'type': null,
      'file': null,
      'isSubmitted': false,
      'isSaved': false,
      'url': null
    }

    obj.type = event;
    obj.file = null;
    this.files.push(obj);

    setTimeout(() => {
      let newForm: FormGroup = this.fieldCS.toFormGroup([]);

      // Reset form field values
      this.formFields.forEach(form => {
        form.value = '';
      })

      newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);

      // Set default ad status 
      newForm.controls['enabled'].setValue(true);

      newForm.controls['name'].setValue(`Creative${this.files.length - 1}`);
      switch (event) {
        case 'link':
          newForm.controls['type'].setValue('Third-Party Ad');
          break;
        case 'placeholder':
          newForm.controls['type'].setValue('Placeholder');
          break;
        case 'standard':
          newForm.controls['type'].setValue('Standard');
          break;
      }

      this.overallForm.push(newForm);
      this.activeFileIndex = this.overallForm.length - 1;
      this.resetToMainTab = !this.resetToMainTab;
      this.dataShare.setLoaderState({ loading: false });
      this.hide = false;
    }, 1000);
  }

  handleFileIndexChanged(event) {
    this.hide = true;
    this.dataShare.setLoaderState({ loading: true });
    setTimeout(() => {
      this.activeFileIndex = event;
      this.resetToMainTab = !this.resetToMainTab;
      this.dataShare.setLoaderState({ loading: false });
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
    let urlId = Utility.getIdAndUrl(location.href)[1];

    let data = this.creativesService.handleSubmissionForCreatives(this.overallForm.controls[this.activeFileIndex].value, urlId, this.files[this.activeFileIndex], this.creativeIds[this.activeFileIndex]);
    this.files[this.activeFileIndex]['isSubmitted'] = true;
    if (!data) {
      this.files[this.activeFileIndex]['isSaved'] = false;
    } else {
      this.files[this.activeFileIndex]['isSaved'] = true;
    };
  }

  /* Load Existing Creatives for Edit Flow */
  async loadExistingCreatives(ads) {
    for (let [index, ad] of ads.entries()) {
      let newForm: FormGroup = this.fieldCS.toFormGroup([]);
      newForm['isEditForm'] = true;
      newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);

      let formFields = this.fieldCS.populateValuesToFormFields(this.formFields, ad);
      formFields = this.fieldCS.toFormFieldObjects(formFields);
      this.fieldCS.setValueToFormControl(newForm, this.formFields, ad);

      // Get the creative details
      await this.service.getVPCreativesForAd(ad.id).toPromise().then(result => {
        let creative = result.results[0];

        if (creative) {
          let formFields = this.fieldCS.populateValuesToFormFields(this.formFields, creative);
          formFields = this.fieldCS.toFormFieldObjects(formFields);
          this.fieldCS.setValueToFormControl(newForm, this.formFields, creative);

          // Set Creative Type
          switch (creative.type) {
            case 'standard':
              newForm.controls['type'].setValue('Standard');
              if (creative.asset) {
                this.service.getVPAsset(creative.asset['id']).toPromise().then(result => {
                  ad['creativeFile'] = result['creativeFile'];
                });
              }
              break;
            case 'thirdparty':
              newForm.controls['type'].setValue('Third-Party Ad');
              break;
            case 'spotPlaceholder':
              newForm.controls['type'].setValue('Placeholder');
              break;
          }
          this.creativeIds[index] = creative.id;
        } else {
          this.creativeIds[index] = null;
        }

        // Set a value for delete purposes.
        newForm.controls['adID'].setValue(ad.id);
        newForm.controls['name'].setValue(ad.name);

        // Get the trackers details
        this.service.getVPTracker(ad.id).toPromise().then(result => {
          let events = result.results;

          let array = new FormArray([]);
          newForm.addControl('trackers', array);

          for (let event of events) {
            let formFields = this.formFields.filter(field => field.metaData['tab'] === "trackers");
            let form = this.fieldCS.toFormGroup(formFields);

            form.controls['eventId'].setValue(event.event);
            form.controls['url'].setValue(event.url);
            form.controls['id'].setValue(event.id);

            array.push(form);
          }

          this.files.push(ad);
          this.overallForm.push(newForm);
        })
      })
    }
    this.dataShare.setLoaderState({ loading: false });
  }

  ngOnDestroy() {
    document.documentElement.style.setProperty('--height', this.dataTableHeight);
    this.modalService.hide(12);
    this.dataShare.closeDialogBox();
    this.pageReloadSubscribe.unsubscribe();
  }
}