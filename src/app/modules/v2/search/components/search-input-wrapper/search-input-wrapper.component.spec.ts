import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchInputWrapperComponent } from './search-input-wrapper.component';

describe('SearchInputWrapperComponent', () => {
	let component: SearchInputWrapperComponent;
	let fixture: ComponentFixture<SearchInputWrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SearchInputWrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SearchInputWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
