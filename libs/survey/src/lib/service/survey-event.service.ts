import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface SurveyEvent {
  type: 'save' | 'next' | 'previous' | 'complete';
  data?: any;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class SurveyEventService {
  private eventSubject = new Subject<SurveyEvent>();
  
  // For internal use within the remote app
  private internalEvents$ = this.eventSubject.asObservable();

  // For exposing to the host app
  public get events(): Observable<SurveyEvent> {
    return this.internalEvents$;
  }

  /**
   * Emit a survey event
   * @param type Type of the event (save, next, previous, complete)
   * @param data Optional data to pass with the event
   */
  emitEvent(type: SurveyEvent['type'], data?: any): void {
    const event: SurveyEvent = {
      type,
      data: {
        ...data,
        source: 'remote-app',
        timestamp: Date.now()
      },
      timestamp: Date.now()
    };
    
    console.log('Event details:', event);
    
    this.eventSubject.next(event);
    
    // Also dispatch a custom event that can be listened to from the host app
    try {
      this.dispatchWindowEvent(event);
    } catch (error) {
      console.error('%c[Remote App] Error dispatching window event:', 'color: #F44336; font-weight: bold', error);
    }
  }

  /**
   * Emit a save event
   * @param data Optional data to pass with the event
   */
  save(data?: any): void {
    this.emitEvent('save', data);
  }

  /**
   * Emit a next event
   * @param data Optional data to pass with the event
   */
  next(data?: any): void {
    this.emitEvent('next', data);
  }

  /**
   * Emit a previous event
   * @param data Optional data to pass with the event
   */
  previous(data?: any): void {
    this.emitEvent('previous', data);
  }

  /**
   * Emit a complete event
   * @param data Optional data to pass with the event
   */
  complete(data?: any): void {
    this.emitEvent('complete', data);
  }

  /**
   * Dispatch a custom event on the window object that can be listened to from the host app
   * @param event The event to dispatch
   */
  private dispatchWindowEvent(event: SurveyEvent): void {
    try {
      // Create custom event with bubbling enabled
      const customEvent = new CustomEvent('surveyEvent', { 
        detail: event,
        bubbles: true,
        cancelable: true,
        composed: true // Allows the event to cross the shadow DOM boundary
      });
      
      console.log('Event type:', event.type);
      console.log('Event data:', event.data);
      
      // Dispatch the event on the window object
      window.dispatchEvent(customEvent);  
      // Also dispatch on document for broader reach
      document.dispatchEvent(customEvent); 
      // Also dispatch on window.top if available (for nested contexts)
      if (window.top && window.top !== window) {
        window.top.dispatchEvent(customEvent);  }
      
      // Also send to parent window if this is in an iframe
      if (window.parent !== window) {
        console.log('Message payload:', {
          type: 'surveyEvent',
          data: event
        });
        window.parent.postMessage({
          type: 'surveyEvent',
          data: event
        }, '*');
     } 
    } catch (error) {
      console.error('%c[Remote App] Error dispatching window event:', 'color: #F44336; font-weight: bold', error);
    }
  }
}
