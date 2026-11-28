/**
 * Shared primitives. Server components import from "@/components/ui".
 * A client component must import the file it needs instead
 * ("@/components/ui/Icon"), because Fact, PageLink, TextLink and Pager read
 * the content files and would pull them into the browser bundle.
 */
export { SmartLink, isExternal } from "./SmartLink";
export { ButtonLink } from "./Button";
export { TextLink } from "./TextLink";
export { PageLink } from "./PageLink";
export { PageIcon } from "./PageIcon";
export { Icon, type IconName } from "./Icon";
export { Chip, Chips } from "./Chip";
export { Tag, Tags, Kind, StatusBadge, type BadgeTone } from "./Tag";
export { SectionHeader } from "./SectionHeader";
export { Fact } from "./Fact";
export { MetricStrip, type MetricItem } from "./MetricStrip";
export { Rows, Row } from "./Row";
export { Log, LogRow } from "./Log";
export { Table } from "./Table";
export { Properties, type Property } from "./Props";
export { Prose, Note, Callout } from "./Prose";
export { Pager } from "./Pager";
export { ContactPanel } from "./ContactPanel";
export { Page, PageHeader } from "./Page";
export { Cover } from "./Cover";
export { Views, type ViewDef } from "./Views";
export { OnThisPage, TocMobile, type TocItem } from "./OnThisPage";
export { SearchIcon, MenuIcon, CloseIcon } from "./Icons";
export { ActivityChart } from "./ActivityChart";
