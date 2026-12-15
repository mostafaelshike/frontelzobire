import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { WhoYouRoutingModule } from './who-you-routing-module';
import { WhoYou } from './component/who-you/who-you';


@NgModule({
  declarations: [
    WhoYou
  ],
  imports: [
    CommonModule,
    WhoYouRoutingModule
  ]
})
export class WhoYouModule { }
