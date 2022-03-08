import { Component, Input, SimpleChanges, OnChanges } from '@angular/core';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-creatives-repository-preview',
  templateUrl: './creatives-repository-preview.component.html',
  styleUrls: ['./creatives-repository-preview.component.scss']
})
export class CreativesRepositoryPreviewComponent implements OnChanges{

  @Input() type = '';
  @Input() formFields = [];
  @Input() form;
  @Input() activeFileIndex;
  @Input() files = [];
  @Input() creativeTypes: any;
  @Input() creativeFileFormats: any;

  creativeType: string;
  acceptedFileFormats: string = '';

  constructor(
    private service: ApiService,
    private util: UtilsService,
    private fileSizePipe: FileSizePipe
    ) {
  }

  ngOnInit() {
    if (this.form) {
      this.form.get('asset')?.valueChanges.subscribe(val => {
        if (val) {
          this.handleAssetSelect(val['id']);
        }
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes?.type?.currentValue) {
      this.creativeType = changes.type.currentValue;
      if (typeof(changes?.type?.currentValue) == "object") {
        this.creativeType = changes.type.currentValue?.key
      }
    }
    if(changes?.creativeFileFormats?.currentValue) {
      const format = changes.creativeFileFormats.currentValue;
      this.acceptedFileFormats = '.' + format.image.replace(/,/g,',.') + ',.' + format.video.replace(/,/g,',.')
    }
  }

  resetPreview() {
    this.files[this.activeFileIndex] = {
      'type': null,
      'file': null,
      'isSubmitted': false,
      'isSaved': false,
      'url': null
    };
    this.form.controls['asset'].setValue('');
  }

  showPreview(url) {
    window.open(url, '_blank');
  }

  handleAssetSelect(assetId) {
    this.service.getVPAsset(assetId).subscribe(result => {
      this.form.controls['type'].setValue('Standard');
      this.files[this.activeFileIndex] = {'file': result['file'], 'type': 'standard', 'id': result['id']};
    })
  }

  dropped(files: NgxFileDropEntry[]) {
    for (const droppedFile of files) {
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          
          reader.onloadend = () => {
            file['url'] = reader.result;
          }
          this.handleFileUpload(file)

        });
      }
    }
  }

  handleFileUpload(file) {
    if(this.util.isFileExtensionMatching(file?.name, this.creativeFileFormats.image)) {
      const type =  this.creativeTypes?.filter(type => type?.key == "image")[0]
      this.form.controls['type'].setValue(type);
    } else if(this.util.isFileExtensionMatching(file?.name, this.creativeFileFormats.video)) {
      const type =  this.creativeTypes?.filter(type => type?.key == "video")[0]
      this.form.controls['type'].setValue(type);
    } else {
      this.util.setToast("The uploaded file format is not supported.", 'error');
      return
    }
    const size = this.fileSizePipe.transform(file?.size);
    this.form.controls['size'].setValue(size);
    this.files[this.activeFileIndex] = {'file': file, 'type': 'file'};
  }

  handleLinkClick(type) {
    switch (type) {
      case 'videoVastURL':
        const vastURIType =  this.creativeTypes?.filter(type => type?.key == "videoVastURL")[0]
        this.form.controls['type'].setValue(vastURIType);
        break;
      case 'asset':
        const imageType =  this.creativeTypes?.filter(type => type?.key == "image")[0]
        this.form.controls['type'].setValue(imageType);
        break;
    }
  }
}