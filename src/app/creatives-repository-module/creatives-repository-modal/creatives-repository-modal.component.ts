import { Component, ViewChild, Input } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute } from '@angular/router';
import { Utility } from 'src/app/_helper/utils';
import { Subscription } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { CreativeRepositoryService } from 'src/app/_services/creative-repository.service';
import { AppConfig } from 'src/app/app.config';
import { UtilsService } from 'src/app/_services/utils.service';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Component({
  selector: 'app-creatives-repository-modal',
  templateUrl: './creatives-repository-modal.component.html',
  styleUrls: ['./creatives-repository-modal.component.scss']
})
export class CreativesRepositoryModalComponent {
  @Input() showHeader: boolean = false;
  @Input() creativeId: string = '';
  @Input() creativeType: any = {};

  modalRef: BsModalRef;

  /* Creatives Modal Variables */
  dataTableHeight: string;
  files = [];
  creativeIds = [];
  activeFileIndex: number = 0;
  hide: boolean = false;
  tabs = [];
  resetToMainTab: boolean = false;
  initialLoad: boolean = true;
  creativeTypes: any;
  editMode: boolean = false;
  isSaveButtonDisabled: boolean = false;
  creativeFileFormats: any = {
    image: '',
    video: ''
  }

  /* Form Variables */
  overallForm = new FormArray([]);
  formFields = [];
  formGroupName: string = "createCreatives";

  /* Subscription */
  pageReloadSubscribe: Subscription;
  creativeListSubscribe: Subscription;

  @ViewChild('creativesModal', { static: true }) creativesModal;

  constructor(
    private service: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private creativeRepositoryService: CreativeRepositoryService,
    private util: UtilsService,
    private fileSizePipe: FileSizePipe,
    private preference: PrefrencesService
  ) {
    this.preference.getPreferences().subscribe(result => {
      this.creativeFileFormats.image = result.filter(el => el['name'] == 'creative_file_format')[0]['value']['image'];
      this.creativeFileFormats.video = result.filter(el => el['name'] == 'creative_file_format')[0]['value']['video'];
    });
    this.pageReloadSubscribe = this.dataShare.getPageReload().subscribe(result => {      
      if (result && !this.initialLoad) {
        this.loadForm(this.formGroupName);
      }
    });
    this.creativeListSubscribe = this.dataShare.getCreativeList().subscribe(result => {
      this.isSaveButtonDisabled = false;   
      if(result) {
        this.deleteCreatedFile()
      }
    });
  }

  ngOnInit(): void {
    this.editMode = this.creativeId? true: false;
    this.dataTableHeight = document.documentElement.style.getPropertyValue('--height');
    this.service.getCreativeTypes().subscribe(types => {
      this.creativeTypes = types?.results;
      this.creativeType = types?.results?.filter(type => type?.key == this.creativeType)[0]
      this.loadForm(this.formGroupName);
      this.initialLoad = false;
    })
    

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
    this.service.getFormGroupConfiguration(formGroupName).subscribe(result => {
      if (Array.isArray(result['results'])) {
        // Set the tabs needed
        this.tabs = result.results[0]['meta']['tabs'];

        // Filter out form fields
        if (this.formFields.length == 0) {
          this.formFields = this.fieldCS.toExistingFormFieldObjects(this.formFields, result.results[0]['fields']);
        }
        if(this.creativeId) {
          this.service.getCreative(this.creativeId).subscribe(result => {
            this.loadExistingCreatives(result);
          })
        } else {
          this.handleCreativeAdd();
        }
      }
    });
  }

  handleCreativeAdd(event?) {
    this.hide = true;
    this.dataShare.setLoaderState({ loading: true });

    let obj = {
      'type': null,
      'file': null,
      'isSubmitted': false,
      'isSaved': false,
      'url': null
    }

    if(event?.file) {
      this.files.push({'file': event.file, 'type': 'file'});
    } else {
      obj.type = event;
      obj.file = null;
      this.files.push(obj);
    }

    let newForm: FormGroup = this.fieldCS.toFormGroup([]);

    // Reset form field values
    this.formFields.forEach(form => {
      form.value = '';
    })

    newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);

    newForm.controls['name'].setValue(`Creative${this.files.length - 1}`);
    newForm.controls['type'].setValue(this.creativeType);

    if(event?.file) {
      const file = event.file
      if(this.util.isFileExtensionMatching(file?.name, this.creativeFileFormats.image)) {
        const type =  this.creativeTypes?.filter(type => type?.key == "image")[0]
        newForm.controls['type'].setValue(type);
      } else if(this.util.isFileExtensionMatching(file?.name, this.creativeFileFormats.video)) {
        const type =  this.creativeTypes?.filter(type => type?.key == "video")[0]
        newForm.controls['type'].setValue(type);
      }
      const size = this.fileSizePipe.transform(file?.size);
      newForm.controls['size'].setValue(size);
    }
    // newForm.controls['enabled'].setValue(true);
    
    switch (event) {
      case 'vastURIAndAsset':
        newForm.controls['type'].setValue('Placeholder');
        break;
      case 'asset':
        this.creativeType = this.creativeTypes?.filter(type => type?.key == "image")[0]
        newForm.controls['type'].setValue(this.creativeType);
        break;
    }

    this.overallForm.push(newForm);
    this.activeFileIndex = this.overallForm.length - 1;
    this.resetToMainTab = !this.resetToMainTab;
    this.dataShare.setLoaderState({ loading: false });
    this.hide = false;
  }

  handleFileIndexChanged(event, hideLoder: boolean = false) {
    this.hide = true;
    this.dataShare.setLoaderState({ loading: !hideLoder });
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
    this.isSaveButtonDisabled = true;
    const creativeType = this.overallForm.controls[this.activeFileIndex]['controls'].type.value;
    let data = this.creativeRepositoryService.handleSubmissionForCreatives(this.overallForm.controls[this.activeFileIndex].value, this.files[this.activeFileIndex], creativeType);
    this.files[this.activeFileIndex]['isSubmitted'] = true;
    if (!data) {
      this.files[this.activeFileIndex]['isSaved'] = false;
    } else {
      this.files[this.activeFileIndex]['isSaved'] = true;
    };
    this.dataShare.closeDialogBox();
  }

  /* Load Existing Creatives for Edit Flow */
  async loadExistingCreatives(ad) {
    let newForm: FormGroup = this.fieldCS.toFormGroup([]);
    newForm['isEditForm'] = true;
    newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);

    newForm.controls['id'].setValue(ad.id);
    newForm.controls['name'].setValue(ad.name);

    let formFields = this.fieldCS.populateValuesToFormFields(this.formFields, ad);
    formFields = this.fieldCS.toFormFieldObjects(formFields);
    this.fieldCS.setValueToFormControl(newForm, this.formFields, ad);

    let array = new FormArray([]);
    newForm.addControl('trackers', array);
    for (let event of ad?.trackers) {
      let formFields = this.formFields.filter(field => field.metaData['tab'] === "trackers");
      let form = this.fieldCS.toFormGroup(formFields);

      form.controls['eventId'].setValue(event.event);
      form.controls['url'].setValue(event.url);
      form.controls['id'].setValue(event.id);

      array.push(form);
    }

    this.overallForm.push(newForm);
    if(ad?.file?.id) {
      this.service.getCreativeAsset(ad?.file?.id).subscribe(asset=> {
        ad['file'] = asset;
        this.files.push(ad);
      })
    } else {
      this.files.push(ad);
    }

    this.hide = false;
    this.dataShare.setLoaderState({ loading: false });
  }

  deleteCreatedFile() {
    this.overallForm.removeAt(this.activeFileIndex);
    this.creativeIds.splice(this.activeFileIndex, 1);
    this.files.splice(this.activeFileIndex, 1);

    if (this.activeFileIndex > 1) {
      this.handleFileIndexChanged(this.activeFileIndex - 1, true);
    } else {
      this.handleFileIndexChanged(0, true);
    }
    if(!this.files.length) {
      this.modalService.hide(12);
    }
    this.dataShare.closeDialogBox();
  }

  ngOnDestroy() {
    document.documentElement.style.setProperty('--height', this.dataTableHeight);
    this.modalService.hide(12);
    this.dataShare.closeDialogBox();
    this.pageReloadSubscribe.unsubscribe();
    this.creativeListSubscribe.unsubscribe();
  }
}