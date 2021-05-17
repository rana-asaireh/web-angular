import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StagesBuilderListComponent } from './stages-builder-list.component';

describe('StagesBuilderListComponent', () => {
	let component: StagesBuilderListComponent;
	let fixture: ComponentFixture<StagesBuilderListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StagesBuilderListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StagesBuilderListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
