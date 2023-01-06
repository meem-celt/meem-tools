import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-common-loader',
  templateUrl: './loader.component.html',
  styleUrls: ['./loader.component.scss']
})
export class LoaderComponent {
  @Input() global = false;
  @Input() position = 50;
  @Input() size = 3;
  @Input() text: string;
}
