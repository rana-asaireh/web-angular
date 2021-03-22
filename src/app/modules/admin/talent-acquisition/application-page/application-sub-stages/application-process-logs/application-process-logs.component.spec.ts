import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationProcessLogsComponent } from './application-process-logs.component';

describe('ApplicationProcessLogsComponent', () => {
	let component: ApplicationProcessLogsComponent;
	let fixture: ComponentFixture<ApplicationProcessLogsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicationProcessLogsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicationProcessLogsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
