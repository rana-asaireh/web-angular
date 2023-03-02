import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChecklistProcessLogComponent } from './checklist-process-log.component';

describe('ChecklistProcessLogComponent', () => {
	let component: ChecklistProcessLogComponent;
	let fixture: ComponentFixture<ChecklistProcessLogComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChecklistProcessLogComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChecklistProcessLogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
