import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HostoryRoutingModule } from './hostory-routing-module';
import { Hostory } from './component/hostory/hostory';


@NgModule({
  declarations: [
    Hostory
  ],
  imports: [
    CommonModule,
    HostoryRoutingModule
  ]
})
export class HostoryModule { }
