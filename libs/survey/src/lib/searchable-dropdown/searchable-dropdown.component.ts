import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-searchable-dropdown',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './searchable-dropdown.component.html',
  styleUrls: ['./searchable-dropdown.component.scss'],
})
export class SearchableDropdownComponent {
  @Input() items: any[] = [];
  @Input() displayKey!: string;
  @Input() valueKey!: string;
  @Input() isSelected: any = null;
  @Input() position: 'top' | 'bottom' = 'bottom';
  @Input() required: boolean = false;
  @Input() placeholder: string = 'Select an option';
  @Output() valueSelected: EventEmitter<any> = new EventEmitter();

  searchTerm: string = '';
  selectedValue: any = null;
  filteredItems: any[] = [];
  dropdownOpen = false;
  hasError: boolean = false;

  constructor(private elementRef: ElementRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isSelected']) {
      this.selectedValue = changes['isSelected'].currentValue;
    }
    if (changes['items'] && this.items) {
      this.filteredItems = [...this.items];
      if (this.isSelected !== null) {
        const selectedItem = this.items.find(
          (item) => item[this.valueKey] === this.isSelected
        );
        if (selectedItem) {
          this.selectedValue = selectedItem[this.valueKey];
        }
      }
    }
  }

  toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
    if (!this.dropdownOpen) {
      this.searchTerm = '';
      this.filteredItems = [...this.items];
      this.validateSelection();
    }
  }

  filterItems(searchTerm: string): void {
    if (!searchTerm) {
      this.filteredItems = [...this.items];
    } else {
      const lowerSearchTerm = searchTerm.toLowerCase();
      this.filteredItems = this.items.filter((item) =>
        item[this.displayKey]?.toLowerCase().includes(lowerSearchTerm)
      );
    }
  }

  selectItem(item: any): void {
    this.selectedValue = item[this.valueKey];
    this.valueSelected.emit(item[this.valueKey]);
    this.toggleDropdown();
  }

  validateSelection(): void {
    if (this.required && !this.selectedValue) {
      this.hasError = true;
    } else {
      this.hasError = false;
    }
  }

  onEnterPress(): void {
    if (this.filteredItems.length > 0) {
      this.selectItem(this.filteredItems[0]);
    }
  }

  get selectedItemDisplay(): string {
    if (this.selectedValue !== null) {
      const selectedItem = this.items?.find(
        (item) => item[this.valueKey] === this.selectedValue
      );
      return selectedItem ? selectedItem[this.displayKey] : this.placeholder;
    }
    return this.placeholder;
  }

  clearSearch(event: MouseEvent): void {
    event.stopPropagation();
    this.searchTerm = '';
    this.filteredItems = [...this.items];
    if (!this.dropdownOpen) {
      this.toggleDropdown();
    }
  }

  @HostListener('document:click', ['$event.target'])
  handleOutsideClick(target: HTMLElement): void {
    if (this.dropdownOpen && !this.elementRef.nativeElement.contains(target)) {
      this.dropdownOpen = false;
      this.validateSelection();
    }
  }

}