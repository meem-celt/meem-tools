import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CompactType, GridsterConfig, GridsterItem, GridType } from 'angular-gridster2';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-notch',
  templateUrl: './notch.component.html',
  styleUrls: ['./notch.component.scss']
})
export class NotchComponent implements OnInit {
  includeReconIconRoutes = ['/core', '/channels'];
  serializedData = [];
  dashboard: Array<GridsterItem>;
  options: GridsterConfig = {
    maxCols: 7,
    minCols: 7,
    gridType: GridType.Fit,
    compactType: CompactType.CompactUpAndLeft,
    fixedRowHeight: 40,
    setGridSize: true,
    margin: 5
  };

  constructor(private service: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.getDashboardConfig();
  }

  getDashboardConfig() {
    this.service.getConfiguration('type=Dashboard').subscribe((result) => {
      let dashboard = result.find(dash => dash.name == 'TopBar');
      if (dashboard?.config?.cards) {
        this.service.getConfiguration('type=Card&name__in=' + dashboard.config.cards.map((cardThrough: any) => cardThrough?.card ?? '').join(',')).subscribe(cards => {
          cards = cards.map(card => {
            return { ...card.config, ...dashboard.config.cards.find((cardThrough: any) => cardThrough?.card == card.name) };
          });
          this.serializedData = [...cards];
          this.dashboard = [...this.serializedData.map(card => {
            return {
              x: card.x_axis,
              y: card.y_axis,
              cols: card.width ?? 1,
              rows: card.height ?? 1
            };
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

