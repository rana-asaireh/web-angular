import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessLogStageInfoComponent } from './process-log-stage-info.component';

describe('ProcessLogStageInfoComponent', () => {
	let component: ProcessLogStageInfoComponent;
	let fixture: ComponentFixture<ProcessLogStageInfoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProcessLogStageInfoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProcessLogStageInfoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
