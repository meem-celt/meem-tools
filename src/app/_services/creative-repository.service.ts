import { Injectable } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from './api.service';
import { DataShareService } from './dataShare.service';
import { UtilsService } from './utils.service';

@Injectable({
  providedIn: 'root'
})
export class CreativeRepositoryService {
  constructor(
    private dataShare: DataShareService,
    private utilService: UtilsService,
    private service: ApiService,
    private modalService: BsModalService,
  ) { }


  // Submission data for creatives
  handleSubmissionForCreatives(formData, file, creativeType) {
      
    //Removing empty trackers
      for(let [index, tracker] of formData.trackers.entries()) {
          if(!tracker.eventId || !tracker.url) {
              formData.trackers.splice(index, 1);
          }
      }
      
      formData.type = creativeType;
      let submissionData = { ...formData };
      // Delete eventId and URL
      delete submissionData['eventId'];
      delete submissionData['url'];

      Object.keys(submissionData).forEach(key => {
          if (Array.isArray(submissionData[key]) && key !== 'trackers') {
              submissionData[key] = submissionData[key].map(item => item.id);
          }
      })

      let creativeData = {
        name: submissionData['name'],
        type: submissionData?.type.id,
        advertiser: submissionData?.advertiser?.id,
        brand: submissionData?.brand?.id,
        insertion_point: submissionData.insertion_point,
        size: submissionData?.size,
        vast_uri: submissionData?.vast_uri,
        created_by: JSON.parse(localStorage.getItem('userProfileDetails'))['id'],
        trackers: [],
    };

    //create trackers one by one and then submit the creative
    if(formData.trackers?.length) {
        for (let [index, tracker] of formData['trackers'].entries()) {
            let obj = {
                event: tracker['eventId']['id'],
                url: tracker['url']
            }
            if (tracker['id']) {
                this.service.patchCreativeTracker(obj, tracker['id']).toPromise().then(result => {
                    creativeData['trackers'].push(result.id);
                    if(index === formData.trackers.length - 1) { //If all the trackers are created, submit creative
                        return this.submitCreative(formData, submissionData, file, creativeData);
                    }
                }).catch(error => {
                    return false;
                })
            } else {
                this.service.createCreativeTracker(obj).toPromise().then(result => {
                    creativeData['trackers'].push(result.id);
                    if(index === formData.trackers.length - 1) { //If all the trackers are created, submit creative
                        return this.submitCreative(formData, submissionData, file, creativeData);
                    }
                }).catch(error => {
                    return false;
                })
            }
        }
    } else {
        return this.submitCreative(formData, submissionData, file, creativeData);
    }
  }

  submitCreative(formData, submissionData, file, creativeData): boolean {
    let form = new FormData();

    //Edit Creative
    if (formData['id']) { 
        if (submissionData?.type?.key === 'image' || submissionData?.type?.key === 'video') {
            if (file.file) {
                form.append('file', file.file);
                this.service.patchCreatives(creativeData, formData['id']).toPromise().then(result => {
                    this.utilService.setToast("Creative updated successfully", 'success');
                    this.reloadPageAndTab(true, true);
                }).catch(error => {
                    this.utilService.setToast("Creative could not be updated", 'error');
                    this.reloadPageAndTab();
                    return false;
                })
            } 
        } else {
            this.service.patchCreatives(creativeData, formData['id']).toPromise().then(result => {
                this.utilService.setToast("Creative created successfully", 'success');
                this.reloadPageAndTab(true, true);
            }).catch(error => {
                this.utilService.setToast("Creative could not be created", 'error');
                this.reloadPageAndTab();
                return false;
            })
        }
      } else { //Create Creative
        if (submissionData?.type?.key === 'image' || submissionData?.type?.key === 'video') {
            // Step 3.1 : Create the creative asset (if standard)

            if (file.file) {
                form.append('file', file.file);
                this.service.createCreativeAsset(form).toPromise().then(result => {
                    creativeData['file'] = result['id'];
                    this.service.createCreatives(creativeData).toPromise().then(result => {
                        this.utilService.setToast("Creative created successfully", 'success');
                        this.reloadPageAndTab(true);
                    }).catch(error => {
                        this.utilService.setToast("Creative could not be created", 'error');
                        this.reloadPageAndTab();
                        return false;
                    })
                })
            } 
        } else {
            this.service.createCreatives(creativeData).toPromise().then(result => {
                this.utilService.setToast("Creative created successfully", 'success');
                this.reloadPageAndTab(true);
            }).catch(error => {
                this.utilService.setToast("Creative could not be created", 'error');
                this.reloadPageAndTab();
                return false;
            })
        }
      }
      return true;
  }

  // Reload Page and Tab
  reloadPageAndTab(saved: boolean = false, reloadCreativePage: boolean = false) {
    this.dataShare.toggleReloadDatatable(true);
    if(saved) {
        this.dataShare.setCreativeList(true)
    }
    if(reloadCreativePage) {
        this.dataShare.setReloadCreativePage(true);
    }
  }

  isFormInvalidBasedOnType(controls, file): Boolean {
    switch(controls?.type?.value?.key) {
    case "video":
        return (!file['file'] || (!controls?.insertion_point?.value))? true : false;
    case "image":
        return (!file['file'])? true : false;
    case "videoVastURL":
        return (!controls?.vast_uri?.value)? true : false;
    }
  }
}