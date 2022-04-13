import { Component, Input, Output, ChangeDetectorRef, EventEmitter } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { CreativesService } from 'src/app/_services/creatives.service';
import { Subscription, forkJoin, Observable, of } from 'rxjs';
import { defaultIfEmpty, tap } from 'rxjs/operators';
import { UtilsService } from 'src/app/_services/utils.service';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';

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
  creativeIds = [];
  activeFileIndex: number;
  hide: boolean = false;
  tabs = ['Upload new'];
  selectedTab: string;
  resetToMainTab: boolean = false;
  reloadSubscription: Subscription;
  creativeFileFormats: any;
  modalLoaded = false;
  tabConfig: any;
  adserver: string
  creativeTypes: any[];
  advertiser: string;
  brand: string;
  submit = 0;
  functionName: string;
  functionParam: any;
  config: any;

  constructor(
    private service: ApiService,
    private dataShare: DataShareService,
    private utilService: UtilsService,
    private modalService: BsModalService,
    private fileSizePipe: FileSizePipe,
    private creativesService: CreativesService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    if (!this.isDatatable) {
      document.querySelector("body").style.overflow = "hidden";
    }
    this.adserver = this.name.replace('creatives', '');
    if (this.adserver == 'Invidi') {
      this.url = 'core/ad/';
    } else if (this.adserver == 'Repository') {
      this.url = 'creatives/creative/';
    } else if (this.adserver == 'DFP') {
      this.url = 'creatives/goal_creative_association/';
    }
    if (this.isDatatable) {
      this.reloadSubscription = this.dataShare.getToggleReloadDatatable().subscribe(result => {
        if (result) {
          this.files = null;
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
  }

  getTabConfig(tab: string) {
    this.modalLoaded = false;
    if (!this.isDatatable) {
      this.dataShare.setLoaderState({ loading: true });
    }
    this.service.getTabConfiguration(tab).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.activeFileIndex = -1;
        this.tabConfig = result[0];
        this.creativeFileFormats = this.tabConfig['meta']['creativeFileFormats'];
        this.config = this.tabConfig['meta'];
        if (!this.files) {
          if (this.selectedTab == 'Creatives repository') {
            this.service.getBaseURL('core/goal/?depth=2&fields=lineItem__lead&id=' + this.urlId).subscribe(goalResult => {
              if (goalResult?.results?.[0]?.lineItem?.lead?.advertiser && goalResult?.results?.[0]?.lineItem?.lead?.brand) {
                this.advertiser = goalResult.results[0]['lineItem']['lead']['advertiser'];
                this.brand = goalResult.results[0]['lineItem']['lead']['brand'];
                this.service.getBaseURL('creatives/creative/?depth=1&ordering=id&advertiser=' + this.advertiser + '&brand=' + this.brand).subscribe(result => {
                  this.loadRepositoryCreatives(result.results);
                });
              } else {
                this.loadRepositoryCreatives([]);
              }
            });
          } else if (this.isDatatable) {
            this.service.getBaseURL(this.url + '?ordering=id&campaignAdTarget=' + this.urlId).toPromise().then(result => {
              this['load' + this.adserver + 'Creatives'](result.results);
            });
          } else if (this.id) {
            this.service.getBaseURL('creatives/creative/?depth=1&id=' + this.id).subscribe(result => {
              this.loadRepositoryCreatives(result.results);
            });
          } else if (this.creativeType) {
            this.files = [];
            this.handleCreativeAdd(this.creativeType);
            this.modalLoaded = true;
            if (!this.isDatatable) {
              this.dataShare.setLoaderState({ loading: false });
            }
          }
        } else {
          this.filteredFiles = this.files.filter(el => (this.selectedTab == 'Creatives repository' ? el['isImport'] : !el['isImport']));
          if (this.filteredFiles.length > 0) {
            this.activeFileIndex = 0;
          }
          this.modalLoaded = true;
          if (!this.isDatatable) {
            this.dataShare.setLoaderState({ loading: false });
          }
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
      'enabled': true,
      'name': `Creative${this.files.filter(el => (this.selectedTab == 'Creatives repository' ? el['isImport'] : !el['isImport'])).length}`,
      'isImport': false,
      'isValid': (this.tabConfig.tab.length == 1 ? [false] : (this.tabConfig.tab.length == 2 ? [false, true] : [false, true, false])),
      'campaignAdTarget': this.urlId,
      'created_by': JSON.parse(localStorage.getItem('userProfileDetails'))['id'],
      'advertiser': this.advertiser,
      'brand': this.brand
    };
    let creativeType = '';

    if (event?.file) {
      const file = event.file;
      obj['file'] = file;
      obj['size'] = this.fileSizePipe.transform(file?.size);
      obj['name'] = (file?.name ? file.name.slice(0, file.name.lastIndexOf('.')) : '');
      for (let key in this.creativeFileFormats) {
        if (this.utilService.isFileExtensionMatching(file?.name, this.creativeFileFormats[key])) {
          creativeType = key;
          break;
        }
      }
    } else {
      creativeType = event;
    }

    obj['type'] = this.creativeTypes.filter((type: any) => type?.key == creativeType)[0];
    this.files.push(obj);
    this.filteredFiles = this.files.filter(el => (this.selectedTab == 'Creatives repository' ? el['isImport'] : !el['isImport']));
    this.handleFileIndexChanged(this.filteredFiles.length - 1);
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
    if (!this.isDatatable) {
      this.dataShare.setLoaderState({ loading: true });
    }
    let [submitObservable, errorFiles] = this.creativesService.submitCreatives(this.files.filter(el => !el['isImport'] || el['isSelected']), this.adserver, this.config);
    submitObservable.subscribe(result => {
      this.modalService.hide(12);
      let successFiles = this.files.filter(el => !el['isImport'] || el['isSelected']).length - errorFiles;
      if (successFiles) {
        this.utilService.setToast(successFiles + ' Creatives ' + (this.id || this.isDatatable ? 'updated' : 'added') + ' successfully', 'success');
      }
      if (errorFiles) {
        this.utilService.setToast(errorFiles + ' Creatives ' + (this.id || this.isDatatable ? 'updation' : 'addition') + ' failed', 'error');
      }
      if (this.isDatatable) {
        this.rowCount.emit(this.filteredFiles.length);
      } else {
        this.dataShare.setPageReload(true);
        this.dataShare.setLoaderState({ loading: false });
      }
    });
  }

  loadRepositoryCreatives(ads: any[]) {
    this.files = [];
    for (let ad of ads) {
      let file = {};
      file['isValid'] = (this.tabConfig.tab.length == 1 ? [false] : (this.tabConfig.tab.length == 2 ? [false, true] : [false, true, false]));
      if (this.id) {
        file['isValid'] = file['isValid'].map((el: boolean) => true);
      }
      file['isImport'] = true;
      file['isSelected'] = (this.id ? true : false);
      Object.assign(file, ad);
      file['trackers'] = file['trackers'].map((el: any) => { return { event: el.event, id: el.id, url: el.url } });
      file['campaignAdTarget'] = this.urlId;
      if (!file['advertiser']) {
        file['advertiser'] = this.advertiser;
      }
      if (!file['brand']) {
        file['brand'] = this.brand;
      }
      this.files.push(file);
    }
    this.activeFileIndex = 0;
    this.filteredFiles = this.files.filter(el => el['isImport']);
    this.modalLoaded = true;
    if (!this.isDatatable) {
      this.dataShare.setLoaderState({ loading: false });
    }
  }

  loadInvidiCreatives(ads: any[]) {
    this.files = [];
    let observableBatch: Observable<any>[] = [];
    let loadConfig = this.config['load'];
    for (let ad of ads) {
      let individualBatch = [this.service.getVPCreativesForAd(ad.id), this.service.getVPTracker(ad.id)];
      observableBatch.push(forkJoin(individualBatch).pipe(tap(async ([creativeResult, trackersResult]) => {
        let creative = creativeResult.results[0];
        let trackers = trackersResult.results;
        let fileTrackers = [];
        let file = this.creativesService.setData(ad, loadConfig['ad'], creativeResult);

        for (let tracker of trackers) {
          let newTracker = this.creativesService.setData(tracker, loadConfig['tracker']);
          fileTrackers.push(newTracker);
        }
        
        file['trackers'] = fileTrackers;
        file['advertiser'] = this.advertiser;
        file['brand'] = this.brand;
        file['campaignAdTarget'] = this.urlId;
        Object.assign(file, this.creativesService.setData(ad, loadConfig['ad']['typeData'][creative?.type ? creative.type : 'spotPlaceholder']));
        
        if (file['type'] == 'image') {
          await this.service.getVPAsset(creative.asset['id']).toPromise().then(result => {
            file['file'] = result['creativeFile'];
            for (let key in this.creativeFileFormats) {
              if (this.utilService.isFileExtensionMatching(result['file_name'], this.creativeFileFormats[key])) {
                file['type'] = key;
                break;
              }
            }
          });
        }
        
        file['type'] = this.creativeTypes.filter((type: any) => type?.key == file['type'])[0];
        this.files.push(file);
      })));
    }
    forkJoin(observableBatch).pipe(defaultIfEmpty([])).subscribe(() => {
      this.files.sort((a, b) => (a.id > b.id) ? -1 : 1);
      this.activeFileIndex = 0;
      this.filteredFiles = this.files.filter(el => !el['isImport']);
      this.modalLoaded = true;
      if (!this.isDatatable) {
        this.dataShare.setLoaderState({ loading: false });
      }
    });
  }

  loadDFPCreatives(ads: any[]) {
    this.files = [];
    let observableBatch: Observable<any>[] = [];
    let loadConfig = this.config['load'];
    for (let ad of ads) {
      let file = this.creativesService.setData(ad, loadConfig['ad']);
      let url = loadConfig['ad']['typeData'][file['type']]['url'];
      let id = file[loadConfig['ad']['typeData'][file['type']]['id']];
      observableBatch.push(forkJoin([of(file), this.service.getBaseURL(url + id)]).pipe(tap(([fileResult, creativeResult]) => {
        let newFile = fileResult;
        Object.assign(newFile, this.creativesService.setData(creativeResult, loadConfig['creative']['typeData'][file['type']]));
        newFile['advertiser'] = this.advertiser;
        newFile['brand'] = this.brand;
        newFile['campaignAdTarget'] = this.urlId;
        file['type'] = this.creativeTypes.filter((type: any) => type?.key == file['type'])[0];
        this.files.push(file);
      })));
    }
    forkJoin(observableBatch).pipe(defaultIfEmpty([])).subscribe(() => {
      this.files.sort((a, b) => (a.id > b.id) ? -1 : 1);
      this.activeFileIndex = 0;
      this.filteredFiles = this.files.filter(el => !el['isImport']);
      this.modalLoaded = true;
      if (!this.isDatatable) {
        this.dataShare.setLoaderState({ loading: false });
      }
    });
  }

  changeTab(tab: string) {
    this.selectedTab = tab;
    this.getTabConfig(this.name + (tab == 'Upload new' ? 'New' : 'Import'));
  }

  async delete(index: number) {
    if (this.filteredFiles[index]['is_pushed_to_adserver']) {
      this.utilService.setToast((this.name.includes('Invidi') ? 'Ad' : 'Creative') + ' could not be deleted as it has been pushed.', 'error');
      return;
    }
    if (!this.filteredFiles[index]['id']) {
      this.deleteUnSavedCreative(index);
      return;
    }

    await this.service.deleteBaseUrl(this.url, this.filteredFiles[index]['id']).toPromise().then(result => {
      this.utilService.setToast((this.name.includes('Invidi') ? 'Ad' : 'Creative') + ' deleted successfully.', 'success');
      this.deleteUnSavedCreative(index);
    }, error => {
      this.utilService.setToast((this.name.includes('Invidi') ? 'Ad' : 'Creative') + ' could not be deleted.', 'error');
      this.dataShare.closeDialogBox();
    });
  }

  deleteUnSavedCreative(index: number) {
    this.filteredFiles.splice(index, 1);
    this.files.splice(this.files.indexOf(this.filteredFiles[index]), 1);

    if (index > 0 && index <= this.activeFileIndex) {
      this.activeFileIndex--;
    }
    if (index == 0 && this.filteredFiles.length == 0) {
      this.activeFileIndex = -1;
    }
    this.dataShare.closeDialogBox();
    if (this.isDatatable) {
      this.rowCount.emit(this.filteredFiles.length);
    }
  }

  setData(event: any) {
    Object.assign(this.files.filter(el => ((this.selectedTab == 'Creatives repository' || this.id) ? el['isImport'] : !el['isImport']))[this.activeFileIndex], event);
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
    if (this.files.length && this.files.filter(el => ((this.selectedTab == 'Creatives repository' || this.id) ? el['isImport'] : !el['isImport'])).length) {
      this.submit++;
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
    return this.files.filter(el => tab == 'Creatives repository' ? (el['isImport'] && el['isSelected']) : !el['isImport']).length;
  }

  get saveDisabled(): boolean {
    if (this.files?.length && this.files.filter(el => !el['isImport'] || el['isSelected'])?.length) {
      let submitFiles = this.files.filter(el => !el['isImport'] || el['isSelected']).map(el => !el['isValid'].includes(false));
      return submitFiles.includes(false);
    } else {
      return true;
    }
  }

  ngOnDestroy() {
    if (!this.isDatatable) {
      document.querySelector("body").style.overflow = "auto";
    }
    this.modalService.hide(12);
    this.dataShare.closeDialogBox();
    if (this.reloadSubscription) {
      this.reloadSubscription.unsubscribe();
    }
  }
}
