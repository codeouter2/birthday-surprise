import { Component, OnDestroy } from '@angular/core';
import { NavigationStart, Router, RouterOutlet } from '@angular/router';
import { Subscription } from 'rxjs';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnDestroy {
  title = 'birthday-surprise';

  private historySubscription: Subscription;

  constructor(router: Router) {
    this.historySubscription = router.events.subscribe(event => {
      if (event instanceof NavigationStart && event.navigationTrigger === 'popstate' && event.url.split('?')[0] === '/start-surprise') {
        // Branch history at the email-check page so Forward cannot reopen the editor directly.
        window.history.pushState({}, '', window.location.href);
      }
    });
  }

  ngOnDestroy(): void { this.historySubscription.unsubscribe(); }
}
