import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-notch',
  templateUrl: './notch.component.html',
  styleUrls: ['./notch.component.scss']
})
export class NotchComponent implements OnInit {
  includeReconIconRoutes = ['/core', '/channels'];
  hideNotch = false;
  width: number;
  serializedData = [];

  constructor(private service: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.getDashboardConfig();
  }

  getDashboardConfig() {
    this.service.getConfiguration('type=Dashboard').subscribe((result) => {
      let dashboard = result.find(dash => dash.name == 'Notch');
      this.hideNotch = dashboard?.config?.show === false;
      if (dashboard?.config?.cards?.length && !this.hideNotch) {
        this.width = (105 * dashboard.config.cards.reduce((acc: number, card: any) => { return acc + (card?.width ?? 1) }, 0)) - 10;
        this.service.getConfiguration('type=Card&name__in=' + dashboard.config.cards.map((cardThrough: any) => cardThrough?.card ?? '').join(',')).subscribe(cards => {
          cards = cards.map(card => {
            return { ...card.config, ...dashboard.config.cards.find((cardThrough: any) => cardThrough?.card == card.name) };
          });
          this.serializedData = [...cards];
          this.serializedData.sort((a, b) => a.x_axis - b.x_axis);
          this.serializedData = [...this.serializedData.map(card => {
            return { ...card, width: card?.width ?? 1, height: card?.height ?? 1 };
          })];
          this.cdr.detectChanges();
        });
      }
    });
  }
  
  clickAbiltyOnCampaign() {
    return this.includeReconIconRoutes.findIndex(ele => ele === this.router.url) > -1;
  }
}

