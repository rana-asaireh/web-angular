import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessLogsSubStageComponent } from './process-logs-sub-stage.component';

describe('ProcessLogsSubStageComponent', () => {
	let component: ProcessLogsSubStageComponent;
	let fixture: ComponentFixture<ProcessLogsSubStageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProcessLogsSubStageComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProcessLogsSubStageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
