import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { HostoryRoutingModule } from './hostory-routing-module';
import { Hostory } from './component/hostory/hostory';

@NgModule({
  declarations: [Hostory],
  imports: [CommonModule, RouterModule, HostoryRoutingModule]
})
export class HostoryModule { }
