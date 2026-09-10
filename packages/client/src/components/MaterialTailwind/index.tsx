import {
  Button as MaterialButton,
  Card as MaterialCard,
  CardHeader as MaterialCardHeader,
  Input as MaterialInput,
  Popover as MaterialPopover,
  PopoverContent as MaterialPopoverContent,
  PopoverHandler as MaterialPopoverHandler,
  Tooltip as MaterialTooltip,
  Typography as MaterialTypography,
} from '@material-tailwind/react';

// The installed Material Tailwind release has React type declarations that
// incorrectly require DOM resize handlers. Keep that mismatch at this adapter.
export const Button = MaterialButton as any;
export const Card = MaterialCard as any;
export const CardHeader = MaterialCardHeader as any;
export const Input = MaterialInput as any;
export const Popover = MaterialPopover as any;
export const PopoverContent = MaterialPopoverContent as any;
export const PopoverHandler = MaterialPopoverHandler as any;
export const Tooltip = MaterialTooltip as any;
export const Typography = MaterialTypography as any;
