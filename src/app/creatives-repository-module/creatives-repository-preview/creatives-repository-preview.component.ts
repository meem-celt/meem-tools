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

  creativeType: string;
  currentFile: any;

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
          this.currentFile = file;
          this.handleFileUpload(file)

        });
      }
    }
  }

  handleFileUpload(file) {
    // Add the file to the existing files array
    if(this.util.checkIfImage(file?.name)) {
      const type =  this.creativeTypes?.filter(type => type?.key == "image")[0]
      this.form.controls['type'].setValue(type);
    } else if(this.util.checkIfVideo(file?.name)) {
      const type =  this.creativeTypes?.filter(type => type?.key == "video")[0]
      this.form.controls['type'].setValue(type);
    }
    const size = this.fileSizePipe.transform(file?.size);
    this.form.controls['size'].setValue(size);
    this.files[this.activeFileIndex] = {'file': file, 'type': 'file'};
  }

  handleLinkClick(type) {
    switch (type) {
      case 'link':
        this.form.controls['type'].setValue('Third-Party Ad');
        this.files[this.activeFileIndex]['type'] = 'link';
        break;
      case 'standard':
        this.form.controls['type'].setValue('Standard');
        this.files[this.activeFileIndex]['type'] = 'standard';
        break;
    }
  }
}