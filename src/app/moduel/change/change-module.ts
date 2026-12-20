import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { ChangeRoutingModule } from './change-routing-module';
import { Change } from './component/change/change';

@NgModule({
  declarations: [Change],
  imports: [CommonModule, RouterModule, ChangeRoutingModule]
})
export class ChangeModule { }
