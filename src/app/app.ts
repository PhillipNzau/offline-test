import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterOutlet } from '@angular/router';
import { DataService } from './data.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('off-line-test');
  private dataService = inject(DataService);

  text = '';
  submitted = signal(false);

  online = signal(navigator.onLine);

  uploads = signal<any[]>([]);
  deferredPrompt = signal<any>(null);

  loadUploads() {
    this.dataService.getAllUploads().subscribe((items) => {
      this.uploads.set(items);
    });
  }

  constructor() {
    // Sync on app load
    if (navigator.onLine) {
      this.syncData();
    }

    // Sync when coming back online
    window.addEventListener('online', () => {
      this.online.set(true);
      this.syncData();
    });

    window.addEventListener('offline', () => {
      this.online.set(false);
    });

    this.loadUploads(); // Load uploads into UI

    // Reload uploads whenever you sync data
    window.addEventListener('online', () => {
      this.syncData();
      this.loadUploads();
    });

    window.addEventListener('beforeinstallprompt', (e: Event) => {
      console.log('📦 beforeinstallprompt fired'); // 👈 Add this

      // Prevent automatic prompt
      e.preventDefault();
      this.deferredPrompt.set(e);
    });

    window.addEventListener('appinstalled', () => {
      console.log('✅ App successfully installed');
      this.deferredPrompt.set(null);
    });
  }

  submit() {
    const data = { message: this.text, timestamp: Date.now() };

    if (navigator.onLine) {
      this.uploadToServer(data).then(() => {
        this.submitted.set(true);
        this.loadUploads(); // Refresh after upload
        setTimeout(() => this.submitted.set(false), 2000);
      });
    } else {
      this.dataService.saveOffline(data).subscribe(() => {
        this.submitted.set(true);
        this.loadUploads(); // ✅ show immediately in pending
        setTimeout(() => this.submitted.set(false), 2000);
      });
    }

    this.text = '';
  }

  uploadToServer(data: any): Promise<void> {
    console.log('Uploading to server...', data);
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('✅ Simulated upload complete');
        resolve();
      }, 1000);
    });
  }

  syncData() {
    this.dataService.getUnsynced().subscribe((items: any[]) => {
      if (!items.length) return;

      let syncedCount = 0;

      items
        .filter((item) => !item.synced)
        .forEach((item) => {
          this.uploadToServer(item.data).then(() => {
            this.dataService.markAsSynced(item.id).subscribe(() => {
              syncedCount++;
              if (syncedCount === items.length) {
                this.loadUploads(); // ✅ reload UI after all syncs
              }
            });
          });
        });
    });
  }

  installApp() {
    console.log('def clicked====================================');
    console.log();
    console.log('====================================');
    const promptEvent = this.deferredPrompt();
    if (!promptEvent) return;

    promptEvent.prompt(); // Show the prompt

    promptEvent.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('✅ User accepted the install prompt');
      } else {
        console.log('❌ User dismissed the install prompt');
      }

      this.deferredPrompt.set(null); // Clear the saved prompt
    });
  }
}
