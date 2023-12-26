import { Component, Input, Output, ChangeDetectorRef, EventEmitter } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { CreativesService } from 'src/app/_services/creatives.service';
import { Subscription, forkJoin, Observable, of, lastValueFrom } from 'rxjs';
import { defaultIfEmpty, tap, switchMap } from 'rxjs/operators';
import { UtilsService } from 'src/app/_services/utils.service';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';
import { UserService } from 'src/app/_services/user.service';

@Component({
  selector: 'creatives-modal',
  templateUrl: './creatives-modal.component.html',
  styleUrls: ['./creatives-modal.component.scss']
})
export class CreativesModalComponent {
  @Output() rowCount = new EventEmitter<number>();
  @Input() name: string;
  @Input() id: string;
  @Input() isDatatable = false;
  @Input() hideImport = false;
  @Input() creativeType: string;
  url: string;
  urlId: string;
  files: any[];
  filteredFiles = [];
  savedFiles = [];
  activeFileIndex: number;
  hide: boolean = false;
  tabs = ['Upload new'];
  selectedTab: string;
  reloadSubscription: Subscription;
  creativeFileFormats: any;
  maxUploadSize: number = 0;
  importFileFormats: string
  modalLoaded = false;
  loaded = false;
  tabConfig: any;
  adserver: string
  creativeTypes: any[];
  advertiser: string;
  brand: string;
  dfpCompany = '';
  submit = 0;
  submitWithoutErrorField = 0;
  functionName: string;
  functionParam: any;
  config: any;
  imported: Array<number> = [];
  disabled = false;
  environmentType: string;
  uploading = false;
  params = {};
  next: string;
  events = [];

  constructor(
    private service: ApiService,
    private dataShare: DataShareService,
    private utilService: UtilsService,
    private modalService: BsModalService,
    private fileSizePipe: FileSizePipe,
    private creativesService: CreativesService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    if (!this.isDatatable) {
      document.querySelector("body").className = 'overflow-y-hidden';
    }
    this.adserver = this.name.replace('creatives', '');
    if (this.isDatatable) {
      this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
        if (result === true) {
          this.files = null;
          this.filteredFiles = [];
          this.changeTab('Upload new');
        }
      });
    }
    this.urlId = this.utilService.getIdFromRoute();
    this.service.getCreativeTypes().subscribe(types => {
      this.creativeTypes = types?.results;
      if (!this.isDatatable && !this.hideImport) {
        this.tabs.unshift('Creatives repository');
        this.changeTab('Creatives repository');
      } else {
        this.changeTab('Upload new');
      }
    });
    this.service.getBaseURL('creative/tracker_event/?noPagination=false').subscribe(result => {
      this.events = result;
    });
  }

  getTabConfig(tab: string) {
    this.loaded = false;
    if (!this.isDatatable) {
      this.dataShare.setLoaderState({ loading: true });
    }
    this.service.getTabConfiguration(tab).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.activeFileIndex = -1;
        this.tabConfig = result[0];
        this.creativeFileFormats = this.tabConfig['meta']['creativeFileFormats'];
        this.importFileFormats = this.tabConfig['meta']['importFileFormats'];
        this.maxUploadSize = this.tabConfig['meta']['maxUploadSize'];
        this.config = this.tabConfig['meta'];
        this.url = this.config['load']['ad']['url'];
        if (!this.files) {
          if (this.selectedTab == 'Creatives repository') {
            this.service.getBaseURL('core/goal/?depth=2&fields=lineItem__lead,imported_from_creative,environmentType__name&id=' + this.urlId).subscribe(goalResult => {
              if (goalResult?.results?.[0]) {
                let result = goalResult.results[0];
                this.environmentType = result?.environmentType?.name;
                this.imported = result['imported_from_creative'].map((creative: any) => creative.id);
                if ((result?.lineItem?.lead?.advertiser && result.lineItem?.lead?.brand) || 
                  (result?.dealAdTarget?.deal?.advertiser && result?.dealAdTarget?.deal?.brand)) {
                  this.advertiser = result?.lineItem?.lead?.advertiser ? result.lineItem.lead.advertiser : result.dealAdTarget.deal.advertiser;
                  this.brand = result?.lineItem?.lead?.brand ? result.lineItem.lead.brand : result.dealAdTarget.deal.brand;
                } else if (this.adserver == 'DFP') {
                  this.ngOnDestroy();
                  this.dataShare.setLoaderState({ loading: false });
                  this.utilService.setToast('Advertiser not mapped to DFP');
                  return;
                }
                if (this.config?.repoFilter && this.advertiser && this.brand) {
                  this.params['advertiser'] = this.advertiser;
                  this.params['brand'] = this.brand;
                }
                this.params['type__key__in'] = this.importFileFormats;
                this.params['depth'] = 1;
                this.params['ordering'] = 'id';
                this.params['start'] = 0;
                this.params['show_all_fields'] = true;
                let url = this.url + '?' + this.service.toQueryParams(this.params);
                if (this.adserver == 'DFP') {
                  this.service.getBaseURL('creatives/dfp_company/?omsAdvertiser=' + this.advertiser).subscribe(companyResult => {
                    if (companyResult?.results?.length) {
                      this.dfpCompany = companyResult.results[0].id;
                      this.service.getBaseURL(url).subscribe(result => {
                        this.next = result.next;
                        this.loadRepositoryCreatives(result.results);
                      });
                    } else {
                      this.ngOnDestroy();
                      this.dataShare.setLoaderState({ loading: false });
                      this.utilService.setToast('Advertiser not mapped to DFP');
                    }
                  });
                } else {
                  this.service.getBaseURL(url).subscribe(result => {
                    this.next = result.next;
                    this.loadRepositoryCreatives(result.results);
                  });
                } 
              }
            });
          } else if (this.isDatatable) {
            this.params['campaignAdTarget'] = this.urlId;
            this.params['ordering'] = 'id';
            this.params['show_all_fields'] = true;
            let url = this.url + '?' + this.service.toQueryParams(this.params);
            lastValueFrom(this.service.getBaseURL(url)).then(result => {
              this.next = result.next;
              this['load' + this.adserver + 'Creatives'](result.results).pipe(defaultIfEmpty([])).subscribe((files: any[]) => {
                this.files = files;
                this.activeFileIndex = 0;
                this.filteredFiles = this.files.filter(el => !el['isImport']);
                this.modalLoaded = true;
                this.loaded = true;
                if (!this.isDatatable) {
                  this.dataShare.setLoaderState({ loading: false });
                }
                this.cdr.detectChanges();
              });
            });
          } else if (this.id) {
            this.params['campaignAdTarget'] = this.id;
            this.params['depth'] = 1;
            this.params['show_all_fields'] = true;
            let url = this.url + '?' + this.service.toQueryParams(this.params);
            this.service.getBaseURL(url).subscribe(result => {
              this.next = result.next;
              this.loadRepositoryCreatives(result.results);
            });
          } else if (this.creativeType) {
            this.files = [];
            this.handleCreativeAdd(this.creativeType);
            this.modalLoaded = true;
            this.loaded = true;
            if (!this.isDatatable) {
              this.dataShare.setLoaderState({ loading: false });
            }
            this.cdr.detectChanges();
          }
        } else {
          if (this.selectedTab == 'Creatives repository') {
            this.filteredFiles = [...this.files];
          } else {
            this.filteredFiles = [...this.savedFiles.filter(el => !el['isImport'])];
          }
          if (this.filteredFiles.length > 0) {
            this.activeFileIndex = 0;
          }
          this.modalLoaded = true;
          this.loaded = true;
          if (!this.isDatatable) {
            this.dataShare.setLoaderState({ loading: false });
          }
          this.cdr.detectChanges();
        }
      }
    });
  }

  handleCreativeAdd(event: any) {
    this.hide = true;
    if (!this.isDatatable) {
      this.dataShare.setLoaderState({ loading: true });
    }

    let obj = {
      'file': null,
      'name': `Creative${this.savedFiles.length}`,
      'campaignAdTarget': this.urlId,
      'created_by': this.userService.userProfileDetails['id'],
      'advertiser': this.advertiser,
      'brand': this.brand,
      'dfpCompany': this.dfpCompany
    };
    Object.assign(obj, this.creativesService.setData({}, this.config['new']));

    if (event?.files) {
      for (let file of event.files) {
        let newFile = Object.assign({}, obj);
        newFile['file'] = file;
        newFile['size'] = this.fileSizePipe.transform(file?.size);
        newFile['name'] = (file?.name ? file.name.slice(0, file.name.lastIndexOf('.')) : '');
        for (let key in this.creativeFileFormats) {
          if (this.utilService.isFileExtensionMatching(file?.name, this.creativeFileFormats[key])) {
            newFile['type'] = this.creativeTypes.filter((type: any) => type?.key == key)[0];
            break;
          }
        }
        this.savedFiles.push(newFile);
      }
    } else {
      obj['type'] = this.creativeTypes.filter((type: any) => type?.key == event)[0];
      this.savedFiles.push(obj);
    }

    this.filteredFiles = this.savedFiles.filter(el => !el['isImport']);
    this.handleFileIndexChanged(this.filteredFiles.length - 1);
    this.cdr.detectChanges();
  }

  handleFileIndexChanged(event: number) {
    this.hide = true;
    if (!this.isDatatable) {
      this.dataShare.setLoaderState({ loading: true });
    }
    this.activeFileIndex = event;
    setTimeout(() => {
      if (!this.isDatatable) {
        this.dataShare.setLoaderState({ loading: false });
      }
      this.hide = false;
    }, 250);
  }

  handleSearch(event: any) {
    if (this.params['name__icontains']) {
      delete this.params['name__icontains'];
    }
    if (this.params['type__key']) {
      delete this.params['type__key'];
    }
    this.params = { ...this.params, ...event };
    this.activeFileIndex = -1;
    this.dataShare.setLoaderState({ loading: true });
    let url = this.url + '?' + this.service.toQueryParams(this.params);
    lastValueFrom(this.service.getBaseURL(url)).then(result => {
      this.next = result.next;
      this.loadRepositoryCreatives(result.results);
    });
  }

  handleScroll() {
    if (!this.next) {
      return;
    }
    this.dataShare.setLoaderState({ loading: true });
    lastValueFrom(this.service.getBase(this.next)).then(result => {
      this.next = result.next;
      if (this.isDatatable) {
        this['load' + this.adserver + 'Creatives'](result.results).pipe(defaultIfEmpty([])).subscribe((files: any[]) => {
          this.files = files;
          this.filteredFiles = this.files.filter(el => !el['isImport']);
          this.dataShare.setLoaderState({ loading: false });
        });
      } else {
        this.loadRepositoryCreatives([...this.files, ...result.results], true);
      }
    });
  }

  closeModal() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard changes?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color me-2",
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

  isInvalidForm(): string|Boolean {
    if (this.savedFiles?.length && this.savedFiles.filter(el => !el['isImport'] || el['isSelected'])?.length && !this.disabled) {
      let submitFiles = this.savedFiles.filter(el => !el['isImport'] || el['isSelected']).map(el => !el['isValid'].includes(false));
      if(submitFiles.includes(false)) {
        return "Form is not valid."
      } else {
        return false;
      }
    } else {
      return "No creatives selected or added.";
    }
  }

  handleFormSubmit() {
    if(this.isInvalidForm()) {
      this.utilService.setToast(this.isInvalidForm(), "error");
      return
    }

    this.disabled = true;
    if (!this.isDatatable) {
      this.dataShare.setLoaderState({ loading: true });
    }
    this.activeFileIndex = -1;
    let [submitObservable, errorFiles] = this.creativesService.submitCreatives(this.savedFiles.filter(el => !el['isImport'] || el['isSelected']), this.adserver, this.config, this.imported, this.urlId, this.events);
    this.uploading = true;
    submitObservable.subscribe(result => {
      this.modalService.hide(12);
      let successFiles = this.savedFiles.filter(el => !el['isImport'] || el['isSelected']).length - errorFiles;
      if (successFiles) {
        this.utilService.setToast(successFiles + (successFiles > 1 ? ' Creatives ' : ' Creative ') + (this.id || this.isDatatable ? 'updated' : 'added') + ' successfully');
      }
      if (errorFiles) {
        this.utilService.setToast(errorFiles + (errorFiles > 1 ? ' Creatives ' : ' Creative ') + (this.id || this.isDatatable ? 'updation' : 'addition') + ' failed');
      }
      this.disabled = false;
      this.dataShare.setPageReload(true);
      if (this.isDatatable) {
        this.rowCount.emit(this.filteredFiles.length);
      } else {
        this.dataShare.setLoaderState({ loading: false });
      }
      this.cdr.detectChanges();
    });
  }

  loadRepositoryCreatives(ads: any[], scroll = false) {
    let files = [];
    let loadConfig = this.config['load'];
    for (let ad of ads) {
      let file = this.creativesService.setData(ad, loadConfig['ad']);
      if (loadConfig['tracker']) {
        file['trackers'] = ad['trackers'].map((tracker: any) => this.creativesService.setData(tracker, loadConfig['tracker']));
      }
      file['campaignAdTarget'] = this.urlId;
      if (this.adserver == 'DFP') {
        file['dfpCompany'] = this.dfpCompany;
      }
      files.push(file);
    }
    this.files = [...files];
    this.filteredFiles = this.files.filter(el => el['isImport']);
    if (!scroll) {
      this.activeFileIndex = 0;
      this.modalLoaded = true;
      this.loaded = true;
    }
    if (!this.isDatatable) {
      this.dataShare.setLoaderState({ loading: false });
    }
    this.cdr.detectChanges();
  }

  loadInvidiCreatives(ads: any[]) {
    let files = [];
    let observableBatch: Observable<any>[] = [];
    let loadConfig = this.config['load'];
    for (let ad of ads) {
      let individualBatch = [this.setApi(loadConfig['creative']['url'], ad.id), this.setApi(loadConfig['tracker']['url'], ad.id)];
      observableBatch.push(forkJoin(individualBatch).pipe(switchMap(([creativeResult, trackersResult]) => {
        let creative = creativeResult.results[0];
        let trackers = trackersResult.results;
        let file = this.creativesService.setData(ad, loadConfig['ad'], creativeResult?.results?.[0]);
        if (loadConfig['tracker']) {
          file['trackers'] = trackers.map((tracker: any) => this.creativesService.setData(tracker, loadConfig['tracker']));
        }
        file['advertiser'] = this.advertiser;
        file['brand'] = this.brand;
        file['campaignAdTarget'] = this.urlId;
        Object.assign(file, this.creativesService.setData(ad, loadConfig['ad']['typeData'][creative?.type ? creative.type : 'spotPlaceholder'], creativeResult?.results?.[0]));
        
        if (file['type'] == 'image' && creative?.asset?.['id']) {
          return this.setApi(loadConfig['file']['url'], creative.asset['id']).pipe(tap(result => {
            file['file'] = result[loadConfig['file']['key']];
            for (let key in this.creativeFileFormats) {
              if (this.utilService.isFileExtensionMatching(result['file_name'], this.creativeFileFormats[key])) {
                file['type'] = key;
                break;
              }
            }
            file['type'] = this.creativeTypes.filter((type: any) => type?.key == file['type'])[0];
            files.push(file);
          }));
        } else {
          return of('').pipe(tap(result => {
            file['type'] = this.creativeTypes.filter((type: any) => type?.key == file['type'])[0];
            files.push(file);
          }));
        }
      })));
    }
    return forkJoin(observableBatch).pipe(switchMap(result => {
      return of(files);
    }));
  }

  loadDFPCreatives(ads: any[]) {
    let files = [];
    let observableBatch: Observable<any>[] = [];
    let loadConfig = this.config['load'];
    for (let ad of ads) {
      let file = this.creativesService.setData(ad, loadConfig['ad']);
      let url: string;
      let id: string;
      let fileType: string;
      for (let key in loadConfig['ad']['typeData']) {
        if (ad[key]) {
          fileType = key;
          url = loadConfig['ad']['typeData'][key]['url'];
          id = ad[key];
          break;
        }
      }
      observableBatch.push(forkJoin([of(file), this.setApi(url, id)]).pipe(tap(([fileResult, creativeResult]) => {
        let newFile = fileResult;
        Object.assign(newFile, this.creativesService.setData(creativeResult, loadConfig['ad']['typeData'][fileType]));
        newFile['advertiser'] = this.advertiser;
        newFile['brand'] = this.brand;
        newFile['campaignAdTarget'] = this.urlId;
        newFile['type'] = this.creativeTypes.filter((type: any) => type?.key == file['type'])[0];
        files.push(newFile);
      })));
    }
    return forkJoin(observableBatch).pipe(switchMap(result => {
      return of(files);
    }));
  }

  setApi(url: string, id: string) {
    return this.service.getBaseURL(url + id + (url.includes('depth') ? '' : '/?depth=1'));
  }

  changeTab(tab: string) {
    this.selectedTab = tab;
    this.getTabConfig(this.name + (tab == 'Upload new' ? 'New' : 'Import'));
  }

  delete(index: number) {
    if (this.filteredFiles[index]['is_pushed_to_adserver']) {
      this.utilService.setToast((this.name.includes('Invidi') ? 'Ad' : 'Creative') + ' could not be deleted as it has been pushed.');
      this.dataShare.closeDialogBox();
      return;
    }
    if (!this.filteredFiles[index]['id']) {
      this.deleteUnSavedCreative(index);
      return;
    }

    this.service.deleteBaseUrl(this.url, this.filteredFiles[index]['id']).subscribe({ next: result => {
      this.utilService.setToast((this.name.includes('Invidi') ? 'Ad' : 'Creative') + ' deleted successfully.');
      this.deleteUnSavedCreative(index);
    }, error: error => {
      this.utilService.setToast((this.name.includes('Invidi') ? 'Ad' : 'Creative') + ' could not be deleted.');
      this.dataShare.closeDialogBox();
    }});
  }

  deleteUnSavedCreative(index: number) {
    this.savedFiles.splice(this.savedFiles.indexOf(this.filteredFiles[index]), 1);
    this.filteredFiles.splice(index, 1);
    if (this.isDatatable) {
      this.files.splice(index, 1);
    }
    let currentIndex = this.activeFileIndex;
    this.activeFileIndex = -1;

    setTimeout(() => {
      if (!(index == 0 && index == currentIndex && this.filteredFiles.length) && index <= currentIndex) {
        currentIndex--;
      }
      this.activeFileIndex = currentIndex;
      this.dataShare.closeDialogBox();
      if (this.isDatatable) {
        this.rowCount.emit(this.filteredFiles.length);
      }
      this.cdr.detectChanges();
    }, 250);
  }

  setData(event: any, index = this.activeFileIndex) {
    let data = {};
    if (this.selectedTab == 'Upload New') {
      data = this.utilService.setSubmitData(this.savedFiles.filter(el => !el['isImport'])[index], event);
      Object.assign(this.savedFiles.filter(el => !el['isImport'])[index], data);
    } else {
      let id = this.filteredFiles[index]?.id ?? this.filteredFiles[index]?.importId;
      let exist = this.savedFiles.findIndex(el => ((el?.id ?? el.importId) == id));
      if (exist != -1) { 
        data = this.utilService.setSubmitData(this.savedFiles[exist], event);
        Object.assign(this.savedFiles[exist], data);
      } else {
        data = this.utilService.setSubmitData(this.filteredFiles[index], event);
        this.savedFiles.push(data);
      }
      Object.assign(this.filteredFiles[index], this.utilService.setSubmitData(this.filteredFiles[index], event));
    }
    if (this.functionName) {
      if (this.functionParam !== undefined) {
        this[this.functionName](this.functionParam);
      } else {
        this[this.functionName]();
      }
      this.functionName = null;
      this.functionParam = null;
    }
    this.cdr.detectChanges();
  }

  submitEmitter(functionName?: string, functionParam?: any) {
    if (functionName) {
      this.functionName = functionName;
    }
    if (functionParam !== undefined) {
      this.functionParam = functionParam;
    }
    if (this.filteredFiles.length) {
      if (functionName == 'handleFormSubmit') {
        this.submit++;
      } else {
        this.submitWithoutErrorField++;
      }
    } else {
      if (this.functionName) {
        if (this.functionParam !== undefined) {
          this[this.functionName](this.functionParam);
        } else {
          this[this.functionName]();
        }
        this.functionName = null;
        this.functionParam = null;
      }
    }
    this.cdr.detectChanges();
  }

  count(tab: string): number {
    return this.savedFiles.filter(el => tab == 'Creatives repository' ? (el['isImport'] && el['isSelected']) : !el['isImport']).length;
  }

  get saveDisabled(): boolean {
    if (this.savedFiles?.length && this.savedFiles.filter(el => !el['isImport'] || el['isSelected'])?.length && !this.disabled) {
      let submitFiles = this.savedFiles.filter(el => !el['isImport'] || el['isSelected']).map(el => !el['isValid'].includes(false));
      return submitFiles.includes(false);
    } else {
      return true;
    }
  }

  ngOnDestroy() {
    if (!this.isDatatable) {
      document.querySelector("body").className = 'overflow-y-auto';
    }
    this.modalService.hide(12);
    this.dataShare.closeDialogBox();
    if (this.reloadSubscription) {
      this.reloadSubscription.unsubscribe();
    }
  }
}
