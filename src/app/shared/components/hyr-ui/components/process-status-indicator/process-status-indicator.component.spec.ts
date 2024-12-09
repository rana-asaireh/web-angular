import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessStatusIndicatorComponent } from './process-status-indicator.component';

describe('ProcessStatusIndicatorComponent', () => {
	let component: ProcessStatusIndicatorComponent;
	let fixture: ComponentFixture<ProcessStatusIndicatorComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProcessStatusIndicatorComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProcessStatusIndicatorComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
