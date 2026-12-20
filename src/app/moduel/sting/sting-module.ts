import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { StingRoutingModule } from './sting-routing-module';
import { Stting } from './component/stting/stting';

@NgModule({
  declarations: [Stting],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    StingRoutingModule
  ]
})
export class StingModule { }
