import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'creatives-preview',
  templateUrl: './creatives-preview.component.html',
  styleUrls: ['./creatives-preview.component.scss']
})
export class CreativesPreviewComponent {

  @Input() type = '';
  @Input() formFields = [];
  @Input() form;
  @Input() activeFileIndex;
  @Input() files = [];

  constructor(private service: ApiService) {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.files && changes.files.currentValue) {
      this.getImageDimensions(changes.files.currentValue[this.activeFileIndex].file);
    }
  }

  ngOnInit() {
    if (this.form) {
      this.form.get('asset').valueChanges.subscribe(val => {
        if (val) {
          this.handleAssetSelect(val['id']);
        }
      });
    }
  }

  checkIfImage(filename) {
    if(filename) {
      if (!filename.match(/.(jpg|jpeg|png|gif)$/i)) {
        return false;
      } else {
        return true;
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
  }

  showPreview(url) {
    window.open(url, '_blank');
  }

  getImageDimensions(file) {
    if (this.checkIfImage(file.name)) {
      let img = new Image();
      img.src = window.URL.createObjectURL(file);
      img.onload = () => {
        this.files[this.activeFileIndex]['imgDimensions'] = img.naturalWidth + 'x' + img.naturalHeight;
      }
    } 
  }

  handleAssetSelect(assetId) {
    this.service.getVPAsset(assetId).subscribe(result => {
      this.form.controls['type'].setValue('Standard');
      this.files[this.activeFileIndex] = {'creativeFile': result['creativeFile'], 'type': 'standard', 'id': result['id']};
    })
  }

  handleFileUpload(file) {
    // Add the file to the existing files array
    this.form.controls['type'].setValue('Standard');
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