import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StagesTemplatesListComponent } from './stages-templates-list.component';

describe('StagesTemplatesListComponent', () => {
	let component: StagesTemplatesListComponent;
	let fixture: ComponentFixture<StagesTemplatesListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StagesTemplatesListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StagesTemplatesListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
