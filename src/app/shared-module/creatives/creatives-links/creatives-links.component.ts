import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';
import { ApiService } from 'src/app/_services/api.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { UtilsService } from 'src/app/_services/utils.service';
import * as _ from 'underscore';

@Component({
  selector: 'creatives-links',
  templateUrl: './creatives-links.component.html',
  styleUrls: ['./creatives-links.component.scss']
})
export class CreativesLinksComponent implements OnInit {
  @Output() createNewBlock = new EventEmitter<any>();
  @Input() isDatatable: boolean;
  @Input() hide: boolean;
  @Input() creativeFileFormats: any;
  @Input() maxUploadSize: number = 0;
  @Input() name: string;
  @Input() adserver: string;
  @Input() environmentType: string;
  acceptedFileFormats = '';
  showLink = true;
  showFile = true;

  constructor(private utilService: UtilsService, private formUtilService: FormUtilService, 
    private fileSizePipe: FileSizePipe, private preferences: PrefrencesService) { }

  ngOnInit(): void {
    if (this.adserver == 'DFP' && this.environmentType) {
      if (this.environmentType == 'BROWSER') {
        this.showLink = false;
      }
      if (this.environmentType == 'VIDEO_PLAYER') {
        this.showFile = false;
      }
    }
    this.handleLinkClick = _.debounce(this.handleLinkClick, 500);
    this.acceptedFileFormats = '.';
    for (let key in this.creativeFileFormats) {
      this.acceptedFileFormats += this.creativeFileFormats[key].replace(/,/g, ',.') + ',.';
    }
    this.acceptedFileFormats = this.acceptedFileFormats.slice(0, -2);
    if (!this.maxUploadSize) {
      this.preferences.getPreferences().subscribe(preferences => {
        if (preferences) {
          const fileExtensionsAllowedForUpload = preferences[preferences.findIndex(x => x['name'] === "file_extensions_allowed_for_upload")]['value'];
          if (fileExtensionsAllowedForUpload?.maxUploadSize) {
            this.maxUploadSize = fileExtensionsAllowedForUpload.maxUploadSize;
          }
        }
      });
    }
  }

  handleLinkClick(type: string) {
    this.createNewBlock.emit(type);
  }

  handleFileUpload(files: any) {
    let deleteIds = [];
    for (let index = 0; index < files.files.length; index++) {
      let file = files.files[index]

      if (file.size > this.maxUploadSize && this.maxUploadSize) {
        deleteIds.push(index);
        this.utilService.setToast(`File size is greater than the limit of ${this.fileSizePipe.transform(this.maxUploadSize)}`, 'error');
      } else if (this.utilService.isFileAllowed(file.name, this.acceptedFileFormats.split(','))) {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = () => {
          files.files[index]['file'] = reader.result;
        }
      } else {
        deleteIds.push(index);
        this.utilService.setToast('Allowed file types are ' + this.acceptedFileFormats.replace(/,/g, ', '), 'error');
      }
    }

    let fileList = [...files.files]

    if (deleteIds.length) {
      deleteIds.forEach(id => {
        fileList.splice(id, 1);
      });
    }
    
    this.createNewBlock.emit({ event: "asset", files: fileList });
  }

  openModal() {
    let config = {
      type: 'creativesModal',
      key: this.name
    };
    this.formUtilService.setCreateEntityForm(config, false, {}, {});
  }
}
