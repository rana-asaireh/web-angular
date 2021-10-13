import { Injectable } from '@angular/core';
import {Observable} from "rxjs";
import {apiPaths} from "@shared/api-paths";
import {map} from "rxjs/operators";
import {HttpClient} from "@angular/common/http";
import {ReminderActionModel} from "@shared/models/reminder-action.model";
import {Reminder, Reminders} from "@shared/models/reminders.model";

@Injectable({
    providedIn: 'root'
})
export class RemindersService {

    constructor(private http: HttpClient) { }

    /**
     * get reminders actions list
     * @return Observable
     */
    getActionsList(filter: {} = {}): Observable<ReminderActionModel[]> {
        return this.http.get(apiPaths.admin.reminders.actionsList, { params: filter }).pipe(
            map((data: any) => {
                return data;
            }),
        );
    }

    /**
     * get reminders list
     * @return Observable
     */
    getAllReminders(page: number = 1): Observable<Reminders> {
        return this.http.get(`${apiPaths.admin.reminders.getAll}?page=${page}`).pipe(
            map((data: any) => {
                return data;
            }),
        );
    }

    /**
     * get reminder item
     * @return Observable
     */
    getReminder(id = ''): Observable<Reminder> {
        return this.http.get(`${apiPaths.admin.reminders.getReminder.replace('{id}', id)}`).pipe(
            map((data: any) => {
                return data;
            }),
        );
    }

    /**
     * add new reminder
     * @return Observable
     */
    addNewReminder(reminder: {} = {}): Observable<Reminder> {
        return this.http.post(apiPaths.admin.reminders.add, reminder).pipe(
            map((data: any) => {
                return data;
            }),
        );
    }

    /**
     * update reminder
     * @return Observable
     */
    updateReminder(reminder: any = {}): Observable<Reminder> {
        return this.http.put(apiPaths.admin.reminders.update.replace('{id}', reminder.id), reminder).pipe(
            map((data: any) => {
                return data;
            }),
        );
    }

    /**
     * delete reminder
     * @return Observable
     */
    deleteReminder(id: string): Observable<Reminder> {
        return this.http.delete(apiPaths.admin.reminders.delete.replace('{id}', id)).pipe(
            map((data: any) => {
                return data;
            }),
        );
    }
}
