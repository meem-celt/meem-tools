import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SimulationComponent } from './simulation/simulation.component';
import { SimulationRoutingModule } from './simulation-routing.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';



@NgModule({
  declarations: [SimulationComponent],
  imports: [
    CommonModule,
    SimulationRoutingModule,
    SharedModuleModule
  ]
})
export class SimulationModule { }
