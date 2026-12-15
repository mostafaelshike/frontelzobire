import { NgModule, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/auth.interceptor';
import { loadingInterceptor } from './core/loading.interceptor';
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Navbar } from './moduel/navbar/component/navbar/navbar';
import { Footer } from './moduel/footer/component/footer/footer';
import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { NotificationsComponent } from './shared/notifications/notifications';

@NgModule({
  declarations: [
    App,
    Navbar,
    Footer,
 
  ],
imports: [
    BrowserModule,
    CommonModule,
    RouterModule,
    FormsModule,
    AppRoutingModule,
    NotificationsComponent
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor, loadingInterceptor]))
  ],
  bootstrap: [App]
})
export class AppModule { }
