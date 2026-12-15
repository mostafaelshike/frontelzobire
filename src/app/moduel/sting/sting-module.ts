import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StingRoutingModule } from './sting-routing-module';
import { Stting } from './component/stting/stting';


@NgModule({
  declarations: [
    Stting
  ],
  imports: [
    CommonModule,
    StingRoutingModule
  ]
})
export class StingModule { }
