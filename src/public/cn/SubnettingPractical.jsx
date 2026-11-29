import { useState } from "react";

const BASE = [192, 168, 100, 0];
const BASE_PREFIX = 24;
const PREFIX_TICKS = [24, 25, 26, 27, 28, 29, 30];

function toBinaryOctets(ip) {
  return ip.map((value) => value.toString(2).padStart(8, "0"));
}

function prefixMask(prefix) {
  const bits = "1".repeat(prefix) + "0".repeat(32 - prefix);
  return [0, 8, 16, 24].map((start) =>
    Number.parseInt(bits.slice(start, start + 8), 2),
  );
}

function OctetRow({ label, octets, decimal, prefix }) {
  return (
    <>
      <div className="text-[#a6a6a6] text-xs sm:text-[15px] font-medium">
        {label}
      </div>
      <div className="grid grid-cols-4 gap-1.5 sm:gap-4 md:gap-6">
        {octets.map((octet, octetIndex) => (
          <div
            key={`${label}-${octetIndex}`}
            className="flex font-mono text-[10px] sm:text-sm md:text-base tracking-tight whitespace-nowrap"
          >
            {octet.split("").map((bit, bitIndex) => {
              const globalBit = octetIndex * 8 + bitIndex;
              const isNetwork = globalBit < prefix;
              const isBorrowed = globalBit >= BASE_PREFIX && globalBit < prefix;

              return (
                <span
                  key={bitIndex}
                  className={`${isNetwork
                      ? "text-[#4ca3ff] font-semibold"
                      : "text-[#b7b7b7]"
                    } ${isBorrowed
                      ? "underline decoration-[#4ca3ff] decoration-2 underline-offset-[5px]"
                      : ""
                    }`}
                >
                  {bit}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div className="col-start-2 sm:col-start-auto text-left sm:text-right text-[#c5ccd4] font-mono text-xs sm:text-sm whitespace-nowrap tabular-nums">
        {decimal}
      </div>
    </>
  );
}

export default function SubnettingPractical() {
  const [prefix, setPrefix] = useState(25);
  const [subnetIndex, setSubnetIndex] = useState(0);

  const borrowedBits = prefix - BASE_PREFIX;
  const hostBits = 32 - prefix;
  const subnetCount = 2 ** borrowedBits;
  const addressesPerSubnet = 2 ** hostBits;
  const usableHosts = addressesPerSubnet - 2;

  const activeSubnet = Math.min(subnetIndex, subnetCount - 1);
  const subnetStart = activeSubnet * addressesPerSubnet;
  const subnetEnd = subnetStart + addressesPerSubnet - 1;

  const network = [BASE[0], BASE[1], BASE[2], subnetStart];
  const broadcast = [BASE[0], BASE[1], BASE[2], subnetEnd];
  const firstHost = [BASE[0], BASE[1], BASE[2], subnetStart + 1];
  const lastHost = [BASE[0], BASE[1], BASE[2], subnetEnd - 1];
  const mask = prefixMask(prefix);

  const handlePrefixChange = (nextPrefix) => {
    setPrefix(nextPrefix);
    setSubnetIndex(0);
  };

  return (
    <div className="bg-[#252525] text-[#e7e7e7] rounded-xl p-5 sm:p-8 md:px-14 md:py-9">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
        <h2 className="font-[family-name:var(--font-display)] font-semibold text-xl sm:text-2xl tracking-tight m-0 text-white tabular-nums">
          {network.join(".")}/{prefix}
        </h2>
        <div className="text-[#a5a5a5] text-sm whitespace-nowrap tabular-nums">
          {subnetCount} × {addressesPerSubnet}
        </div>
      </div>

      <div
        aria-label="Binary address and subnet mask"
        className="grid grid-cols-[52px_minmax(0,1fr)] sm:grid-cols-[64px_minmax(0,1fr)_165px] gap-x-3 sm:gap-x-4 gap-y-2.5 items-center"
      >
        <OctetRow
          label="Address"
          octets={toBinaryOctets(network)}
          decimal={network.join(".")}
          prefix={prefix}
        />
        <OctetRow
          label="Mask"
          octets={toBinaryOctets(mask)}
          decimal={mask.join(".")}
          prefix={prefix}
        />
      </div>

      <div className="mt-3.5 mb-6 ml-[64px] sm:ml-[80px] flex justify-between text-[#4ca3ff] text-xs sm:text-sm">
        <span>/{BASE_PREFIX}</span>
        <span>
          {borrowedBits === 0
            ? "no borrowed bits"
            : `+${borrowedBits} borrowed bit${borrowedBits === 1 ? "" : "s"}`}
        </span>
      </div>

      <div className="flex items-center justify-between gap-4 mb-3.5 text-[#bcbcbc] text-xs sm:text-[15px]">
        <span className="font-mono">{BASE.join(".")}/24</span>
        <span className="text-right tabular-nums">
          {addressesPerSubnet} addresses/subnet
        </span>
      </div>

      <div
        aria-label="Subnet address blocks"
        className="flex w-full min-h-[54px] overflow-hidden rounded-lg bg-[#1d3147] ring-1 ring-white/5"
      >
        {Array.from({ length: subnetCount }, (_, index) => {
          const start = index * addressesPerSubnet;
          const isSelected = index === activeSubnet;
          const showLabel =
            subnetCount <= 8 ||
            isSelected ||
            index === 0 ||
            index === subnetCount - 1;

          return (
            <button
              key={index}
              type="button"
              aria-label={`Select subnet ${index + 1}, from .${start} to .${start + addressesPerSubnet - 1}`}
              aria-pressed={isSelected}
              onClick={() => setSubnetIndex(index)}
              className={`min-w-0 flex-1 border-0 border-r border-[#0f141b]/55 last:border-r-0 font-semibold transition-colors ${isSelected
                  ? "bg-[#1685f8] text-white"
                  : "bg-[#20384f] text-[#b7c0ca] hover:bg-[#2b4c6a]"
                }`}
            >
              {showLabel && (
                <span className="text-[11px] sm:text-sm tabular-nums">
                  .{start}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex justify-between text-[#999] text-xs sm:text-sm mt-2 tabular-nums">
        <span>.0</span>
        <span>.255</span>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_165px] gap-5 items-start">
        <div className="space-y-1.5 text-sm sm:text-[15px]">
          <div className="flex items-center gap-3 min-h-[30px]">
            <span className="w-[100px] sm:w-[116px] text-[#4ca3ff] shrink-0">
              Network
            </span>
            <span className="text-[#e3e3e3] font-medium font-mono break-all">
              {network.join(".")}
            </span>
          </div>
          <div className="flex items-center gap-3 min-h-[30px]">
            <span className="w-[100px] sm:w-[116px] text-[#4ca3ff] shrink-0">
              Usable hosts
            </span>
            <span className="text-[#e3e3e3] font-medium font-mono break-all">
              {firstHost.join(".")} – {lastHost.join(".")}
            </span>
          </div>
          <div className="flex items-center gap-3 min-h-[30px]">
            <span className="w-[100px] sm:w-[116px] text-[#4ca3ff] shrink-0">
              Broadcast
            </span>
            <span className="text-[#e3e3e3] font-medium font-mono break-all">
              {broadcast.join(".")}
            </span>
          </div>
        </div>

        <div className="hidden sm:block text-right text-[#b7b7b7] font-mono text-[13px] leading-8 whitespace-nowrap tabular-nums">
          <div>
            {(subnetStart >> 7) & 1}{" "}
            {(subnetStart & 127).toString(2).padStart(7, "0")}
          </div>
          <div>
            {(subnetEnd >> 7) & 1}{" "}
            {(subnetEnd & 127).toString(2).padStart(7, "0")}
          </div>
        </div>
      </div>

      <hr className="border-0 border-t border-[#484848] my-7" />

      <p className="text-center text-[#c7c7c7] font-serif text-base sm:text-xl mb-7 mt-0">
        {borrowedBits === 0
          ? `0 borrowed bits → 1 subnet; ${hostBits} host bits → ${usableHosts} usable hosts`
          : `${borrowedBits} borrowed → ${subnetCount} subnets; ${hostBits} host bits → ${usableHosts} usable hosts`}
      </p>

      <div className="grid gap-4">
        <div className="grid grid-cols-[72px_36px_minmax(0,1fr)] sm:grid-cols-[100px_44px_minmax(0,1fr)] gap-3 items-center">
          <label
            htmlFor="subnet-prefix-slider"
            className="text-[#d0d0d0] text-sm sm:text-base"
          >
            Prefix
          </label>
          <output
            htmlFor="subnet-prefix-slider"
            className="text-[#bdbdbd] text-center tabular-nums text-sm"
          >
            /{prefix}
          </output>
          <input
            id="subnet-prefix-slider"
            type="range"
            min="24"
            max="30"
            step="1"
            value={prefix}
            onChange={(event) => handlePrefixChange(Number(event.target.value))}
            aria-label="CIDR prefix length"
            className="w-full accent-[#1685f8] cursor-pointer"
          />
        </div>

        <div
          aria-hidden="true"
          className="flex justify-between ml-[96px] sm:ml-[168px] mr-1 text-[#707070] text-xs -mt-2 pointer-events-none"
        >
          {PREFIX_TICKS.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        <div className="grid grid-cols-[72px_36px_minmax(0,1fr)] sm:grid-cols-[100px_44px_minmax(0,1fr)] gap-3 items-center">
          <label
            htmlFor="subnet-index-slider"
            className="text-[#d0d0d0] text-sm sm:text-base"
          >
            Subnet
          </label>
          <output
            htmlFor="subnet-index-slider"
            className="text-[#bdbdbd] text-center tabular-nums text-sm"
          >
            .{subnetStart}
          </output>
          <input
            id="subnet-index-slider"
            type="range"
            min="0"
            max={Math.max(0, subnetCount - 1)}
            step="1"
            value={activeSubnet}
            disabled={subnetCount <= 1}
            onChange={(event) => setSubnetIndex(Number(event.target.value))}
            aria-label="Select subnet"
            className="w-full accent-[#1685f8] cursor-pointer disabled:opacity-40"
          />
        </div>
      </div>

      <p className="mt-6 mb-0 text-[#858585] text-xs leading-relaxed text-center">
        Illustration: 192.168.100.0/24 divided into equal-sized IPv4 subnets
        (FLSM).
      </p>
    </div>
  );
}

